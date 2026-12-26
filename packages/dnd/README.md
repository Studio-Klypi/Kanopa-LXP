# @kanopa/dnd

Moteur de drag-and-drop universel pour Kanopa, construit sur [Pragmatic
drag-and-drop](https://atlassian.design/components/pragmatic-drag-and-drop)
d'Atlassian. Il expose des **composables Vue 3** pour trois usages :

- **listes triables** (`useSortableList`) — réordonner des modules, contenus,
  sections...
- **classification en buckets** (`useBucketDrop`) — une réserve d'items non
  classés + N buckets nommés, construit sur `useSortableList`
- **grille fixe avec swap** (`useGridCell`) — widgets de dashboard qui
  s'échangent de position

Le moteur ne mute **jamais** vos données lui-même : il se contente de
détecter l'intention de l'utilisateur (drag, survol, drop) et vous remet un
résultat. C'est à vous de patcher votre store, votre formulaire, etc.

## Installation

Le package fait partie du monorepo Yarn workspaces. Dans une app du
monorepo (ex. `apps/builder`), ajoutez-le en dépendance :

```json
{
  "dependencies": {
    "@kanopa/dnd": "*"
  }
}
```

Puis `yarn install` à la racine. Pas de module Nuxt à enregistrer : ce sont
de simples composables importés là où vous en avez besoin.

**Peer dependency** : `vue ^3.5.0` (déjà fourni par Nuxt 3).

## Concepts clés

### `groupId`

Chaque élément draggable et chaque zone de drop déclarent un `groupId`. Seuls
les éléments qui partagent le même `groupId` peuvent interagir entre eux —
c'est ce qui isole, par exemple, le drag-and-drop des modules d'une page de
celui des sections d'une autre page sur le même écran.

### `DragDropResult<T>`

C'est la forme unique renvoyée par tous les callbacks `onDrop`, quel que soit
le composable utilisé :

```ts
interface DragDropResult<T = unknown> {
  item: T;
  from: { containerId: string; index: number };
  to: { containerId: string; index: number } | null;
}
```

- `item` : le payload que vous avez fourni au moment du drag (via `item()`).
- `from` : la position d'origine (container + index).
- `to` : la position de destination, ou **`null`** si l'item a été lâché en
  dehors de toute zone de drop valide — traitez ce cas comme un drag annulé,
  rien n'a bougé.

C'est toujours vous qui appliquez le changement (ex. `array.splice`, action
de store Pinia...), jamais la lib.

### `Axis`

`"vertical" | "horizontal"` — détermine comment le composable calcule l'index
d'insertion pendant le survol (comparaison des positions Y ou X). Par défaut :
`"vertical"`.

## `useSortableList` — liste réordonnable

Le cas d'usage le plus courant : une liste d'items dans un seul container,
qu'on peut réordonner par drag-and-drop.

```vue
<!-- ModuleList.vue -->
<script setup lang="ts">
import { useSortableList, type DragDropResult } from "@kanopa/dnd";
import { ref } from "vue";

interface ModuleItem {
  id: string;
  title: string;
}

const props = defineProps<{ modules: ModuleItem[] }>();
const emit = defineEmits<{ reorder: [items: ModuleItem[]] }>();

const listEl = ref<HTMLElement | null>(null);

const { isOver, insertionIndex, useItem } = useSortableList<ModuleItem>(
  listEl,
  {
    groupId: "program-modules",
    containerId: "module-list",
    axis: "vertical",
    onDrop: (result: DragDropResult<ModuleItem>) => {
      if (!result.to) return; // drag annulé, on ne touche à rien

      const items = [...props.modules];
      const [moved] = items.splice(result.from.index, 1);
      items.splice(result.to.index, 0, moved!);
      emit("reorder", items);
    },
  },
);
</script>

<template>
  <ul ref="listEl" :class="{ 'is-over': isOver }">
    <ModuleListItem
      v-for="(module, index) in modules"
      :key="module.id"
      :module="module"
      :index="index"
      :use-item="useItem"
      :show-placeholder-before="insertionIndex === index"
    />
  </ul>
</template>
```

Le point important : `useItem` est retourné par `useSortableList` et doit
être appelé **depuis chaque item**, pas depuis le parent — c'est ce qui rend
chaque `<li>` draggable individuellement avec son propre index réactif.

```vue
<!-- ModuleListItem.vue -->
<script setup lang="ts">
import { ref, toRef } from "vue";

const props = defineProps<{
  module: { id: string; title: string };
  index: number;
  useItem: (
    el: ReturnType<typeof ref<HTMLElement | null>>,
    index: ReturnType<typeof toRef<number>>,
    item: () => { id: string; title: string },
  ) => { isDragging: ReturnType<typeof ref<boolean>> };
  showPlaceholderBefore: boolean;
}>();

const itemEl = ref<HTMLElement | null>(null);
const index = toRef(props, "index");

const { isDragging } = props.useItem(itemEl, index, () => props.module);
</script>

<template>
  <div v-if="showPlaceholderBefore" class="drop-placeholder" />
  <li ref="itemEl" :class="{ 'is-dragging': isDragging }">
    {{ module.title }}
  </li>
</template>
```

> En pratique, le type de `useItem` se déduit automatiquement de
> `ReturnType<typeof useSortableList<ModuleItem>>["useItem"]` — pas besoin de
> le retaper à la main dans un vrai projet, l'exemple ci-dessus l'explicite
> uniquement à but pédagogique.

### Rendu du placeholder / preview

La lib ne dessine **rien** visuellement : ni ghost de drag, ni placeholder.
Elle vous donne juste les données pour le faire vous-même :

- `insertionIndex` (sur le container) : où afficher un espace/placeholder
  pendant le survol.
- `isOver` (sur le container) : pour styliser le container entier quand un
  drag le survole (ex. `background` différent).
- `isDragging` (sur chaque item) : pour griser/masquer l'item en cours de
  drag.

> **Important** : le container enregistré via `useDropContainer` (ou
> `useSortableList`/`useBucketDrop`) doit n'avoir comme **enfants DOM directs**
> que les items triables — `insertionIndex` est calculé en comparant la
> position du curseur aux rects de `container.children`, sans distinction. Un
> bouton "ajouter", un spacer, ou même votre propre barre de placeholder
> glissés dans le même container faussent ce calcul (index décalé, voire
> position persistée différente de ce qui est affiché). Deux options :
> - sortez ces éléments non triables du container enregistré (ex. un wrapper
>   dédié autour de la liste, avec le bouton "ajouter" en frère à côté, pas
>   dedans) ;
> - ou marquez-les `data-dnd-ignore="true"` — ces enfants directs sont
>   exclus du calcul d'index, qu'il s'agisse d'un bouton permanent ou d'un
>   placeholder que vous affichez vous-même pendant le survol.

### Drag handle

Pour restreindre la zone de "prise" (ex. une icône `⠿` plutôt que tout
l'élément), passez `dragHandle` — mais notez que `dragHandle` est en interne
géré par `useDraggable`, pas directement exposé par `useItem` de
`useSortableList`. Si vous avez besoin d'un handle dédié sur une liste
triable, utilisez `useDraggable` directement (voir plus bas) au lieu de
`useSortableList.useItem`.

## `useBucketDrop` — classification en buckets

Pour une réserve d'items non classés + plusieurs buckets nommés, où un item
peut passer de la réserve vers un bucket, ou d'un bucket à un autre. C'est un
simple wrapper qui instancie un `useSortableList` par container, tous dans le
même `groupId`.

```vue
<script setup lang="ts">
import { useBucketDrop, type DragDropResult } from "@kanopa/dnd";
import { ref } from "vue";

interface Answer {
  id: string;
  label: string;
}

const poolEl = ref<HTMLElement | null>(null);
const bucketAEl = ref<HTMLElement | null>(null);
const bucketBEl = ref<HTMLElement | null>(null);

const containers = useBucketDrop<Answer>(
  {
    pool: poolEl,
    "bucket-a": bucketAEl,
    "bucket-b": bucketBEl,
  },
  {
    groupId: "quiz-bucketing-question-1",
    axis: "vertical",
    onDrop: (result: DragDropResult<Answer>) => {
      if (!result.to) return;
      moveAnswer(result.item.id, result.from, result.to);
    },
  },
);

// containers.pool.useItem / containers["bucket-a"].useItem / ...
</script>

<template>
  <div class="bucketing">
    <ul ref="poolEl">
      <!-- items de la réserve, via containers.pool.useItem -->
    </ul>
    <ul ref="bucketAEl">
      <!-- items du bucket A, via containers["bucket-a"].useItem -->
    </ul>
    <ul ref="bucketBEl">
      <!-- items du bucket B, via containers["bucket-b"].useItem -->
    </ul>
  </div>
</template>
```

`containers` est un `Record<string, { isOver, insertionIndex, useItem }>`
indexé par la même clé que celle passée dans `containerEls` — donc
`containers.pool`, `containers["bucket-a"]`, etc. Chaque entrée s'utilise
exactement comme le retour de `useSortableList` ci-dessus.

Le `groupId` doit être unique à l'instance de classification (ex. incluant
l'id de la question de quiz), pour ne pas interférer avec une autre
classification affichée ailleurs sur la même page.

## Pattern avancé — déplacer un item entre N containers dynamiques

`useBucketDrop` suppose un nombre de containers **fixe et connu à l'avance**
(un `Record<string, Ref>` passé en une fois). Ça ne convient pas à une liste
de containers **dynamique** — typiquement : déplacer un `Content` d'un
`Stage` vers un autre, alors que les stages sont rendus en `v-for` et
peuvent être ajoutés/supprimés/réordonnés.

La solution : ne pas passer par `useBucketDrop`, mais appeler
`useSortableList` **directement depuis chaque composant de stage**, un par
instance, en partageant le même `groupId` entre tous. C'est le même principe
que `useItem` appelé depuis chaque item — ici appliqué au niveau du
container : chaque `StageCard` monté enregistre son propre container, et
`watchEffect`/`onCleanup` s'occupent de l'enregistrer/désenregistrer au fil
du montage/démontage, donc l'ajout ou la suppression d'un stage à chaud
fonctionne sans rien de spécial à faire.

```vue
<!-- StageCard.vue -->
<script setup lang="ts">
import { useSortableList, type DragDropResult } from "@kanopa/dnd";
import { ref } from "vue";
import type { Content, Stage } from "@kanopa/types";
import { useProgramStore } from "~/stores/program.store";

const props = defineProps<{ stage: Stage }>();
const store = useProgramStore();

const contentsEl = ref<HTMLElement | null>(null);

// Même groupId pour tous les StageCard d'une même version de programme :
// c'est ce qui autorise le passage d'un stage à l'autre.
const { isOver, insertionIndex, useItem } = useSortableList<Content>(
  contentsEl,
  {
    groupId: `program-${store.program!.id}-contents`,
    containerId: props.stage.id,
    axis: "vertical",
    onDrop: (result: DragDropResult<Content>) => {
      if (!result.to) return; // drop hors zone valide, rien ne bouge
      store.moveContent(result.item.id, result.from, result.to);
    },
  },
);
</script>

<template>
  <ul ref="contentsEl" :class="{ 'is-over': isOver }">
    <ContentCard
      v-for="(content, index) in stage.contents"
      :key="content.id"
      :content="content"
      :index="index"
      :use-item="useItem"
      :show-placeholder-before="insertionIndex === index"
    />
  </ul>
</template>
```

Le point clé est l'action `moveContent` du store : `onDrop` ne se déclenche
**qu'une seule fois**, sur le container qui a effectivement reçu le drop —
`result.from.containerId` porte l'id du stage d'origine, `result.to.containerId`
celui du stage de destination (ils sont égaux en cas de simple réordonnement
dans le même stage).

```ts
// program.store.ts
function moveContent(
  contentId: string,
  from: { containerId: string; index: number },
  to: { containerId: string; index: number },
) {
  const stages = program.value!.draftVersion.stages;
  const fromStage = stages.find((s) => s.id === from.containerId)!;
  const toStage = stages.find((s) => s.id === to.containerId)!;

  const [moved] = fromStage.contents.splice(from.index, 1);

  if (fromStage === toStage) {
    // Réordonnement dans le même stage : l'index de destination a été
    // calculé avant le retrait, donc il ne faut l'ajuster que si on vide
    // une case située avant lui.
    const adjustedIndex = from.index < to.index ? to.index - 1 : to.index;
    toStage.contents.splice(adjustedIndex, 0, moved!);
  } else {
    toStage.contents.splice(to.index, 0, moved!);
  }

  // + appel API pour persister le nouvel ordre / le nouveau stage parent.
}
```

Ce pattern se généralise : N stages, chacun un container indépendant, tous
dans le même `groupId` → c'est littéralement ce que fait `useBucketDrop` en
interne, juste sans la contrainte d'un `Record` figé.

## `useGridCell` — grille fixe avec swap

Pour un layout de dashboard en grille fixe : pas d'insertion ni de
redimensionnement, juste un **échange** de position entre deux widgets quand
on en dépose un sur l'autre.

```vue
<script setup lang="ts">
import { useGridCell, type GridSwapResult } from "@kanopa/dnd";
import { ref } from "vue";

interface Widget {
  id: string;
  kind: string;
}

const props = defineProps<{ cellId: string; widget: Widget }>();
const emit = defineEmits<{ swap: [result: GridSwapResult<Widget>] }>();

const cellEl = ref<HTMLElement | null>(null);

const { isDragging, isOver } = useGridCell<Widget>(cellEl, {
  groupId: "dashboard-layout",
  cellId: props.cellId,
  item: () => props.widget,
  onSwap: (result) => emit("swap", result),
});
</script>

<template>
  <div
    ref="cellEl"
    class="grid-cell"
    :class="{ 'is-dragging': isDragging, 'is-over': isOver }"
  >
    {{ widget.kind }}
  </div>
</template>
```

Côté parent, `onSwap` donne directement les deux cellules concernées :

```ts
function onSwap({ a, b }: GridSwapResult<Widget>) {
  // a.cellId / a.item = la cellule d'origine du drag et son contenu
  // b.cellId / b.item = la cellule de destination (celle qui a reçu le drop)
  layout[a.cellId] = b.item;
  layout[b.cellId] = a.item;
}
```

`disabled` (un `Ref<boolean>`) permet de verrouiller une cellule (ex. mode
lecture seule) sans démonter le composable.

## `useDraggable` / `useDropContainer` — building blocks bas niveau

Les trois composables ci-dessus couvrent la quasi-totalité des besoins
produit. `useDraggable` et `useDropContainer` restent accessibles pour des
cas sur mesure (ex. un item draggable avec une zone de prise dédiée, ou un
container avec une logique de calcul d'index différente).

```ts
import { useDraggable, useDropContainer } from "@kanopa/dnd";

const { isDragging } = useDraggable(itemEl, {
  groupId: "my-group",
  item: () => myItem,
  source: () => ({ containerId: "my-container", index: myIndex.value }),
  dragHandle: handleEl, // optionnel : limite la prise à cet élément
  disabled: isLocked, // optionnel
});

const { isOver, insertionIndex } = useDropContainer(containerEl, {
  groupId: "my-group",
  containerId: "my-container",
  axis: "vertical",
  onDrop: (result) => {
    /* ... */
  },
});
```

`useSortableList` est littéralement `useDropContainer` + une fabrique
`useItem` qui appelle `useDraggable` pour vous — lire son code
(`src/sortable/useSortableList.ts`) est la meilleure référence si vous devez
composer les deux blocs vous-même différemment.

## Utilisation dans Nuxt 3

Rien de spécifique à Nuxt n'est requis : ce sont des composables Vue 3
standards, importables directement dans n'importe quel composant `.vue` ou
composable applicatif.

```vue
<script setup lang="ts">
import { useSortableList } from "@kanopa/dnd";
// ...
</script>
```

Points d'attention propres à Nuxt :

- **SSR** : ces composables manipulent le DOM (`HTMLElement`, écoute
  d'événements pointeur) via `watchEffect`, qui ne s'exécute que côté client
  une fois les refs de template peuplées. Aucune précaution SSR
  supplémentaire n'est nécessaire — n'appelez simplement pas ces composables
  dans du code qui tourne uniquement côté serveur (ex. `server/` ou
  `useAsyncData` avec un payload serveur).
- **Auto-import** : les composables ne sont **pas** auto-importés par Nuxt
  (ils ne vivent pas dans `app/composables/`). Importez-les explicitement
  depuis `@kanopa/dnd`.
- **Nettoyage** : chaque composable utilise `watchEffect` avec `onCleanup`
  pour désenregistrer les listeners Pragmatic DnD automatiquement au
  démontage du composant — rien à nettoyer manuellement.

## Référence API

| Export | Rôle |
| --- | --- |
| `useDraggable(el, options)` | Rend un élément draggable. Retourne `{ isDragging }`. |
| `useDropContainer(el, options)` | Enregistre une zone de drop avec calcul d'index de position. Retourne `{ isOver, insertionIndex }`. |
| `useSortableList(containerEl, options)` | Liste triable : `useDropContainer` + fabrique `useItem`. Retourne `{ isOver, insertionIndex, useItem }`. |
| `useBucketDrop(containerEls, options)` | N `useSortableList` partageant un `groupId`. Retourne `Record<string, ReturnType<useSortableList>>`. |
| `useGridCell(el, options)` | Cellule de grille avec swap. Retourne `{ isDragging, isOver }`. |
| `type DragDropResult<T>` | Forme commune des résultats de drop. |
| `type Axis` | `"vertical" \| "horizontal"`. |
| `type GridSwapResult<T>` | Forme du résultat d'échange pour `useGridCell`. |

Pour le détail exact des options de chaque composable, voir les interfaces
`Use*Options` exportées (survolables dans votre IDE via les types) ou
directement les fichiers sous `src/`.
