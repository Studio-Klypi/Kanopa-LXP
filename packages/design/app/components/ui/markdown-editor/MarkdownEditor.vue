<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import {
  Bold,
  Columns2PlusRight,
  Columns3,
  Heading2,
  Heading3,
  Heading4,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Rows2PlusBottom,
  Rows3,
  Strikethrough,
  Table as TableIcon,
  Trash2,
  Undo2,
} from '@lucide/vue';
import { htmlToMarkdown, renderMarkdownToSafeHtml, sanitizeMarkdown } from '@kanopa/markdown';
import Placeholder from '@tiptap/extension-placeholder';
import { TableKit } from '@tiptap/extension-table';
import StarterKit from '@tiptap/starter-kit';
import { EditorContent, useEditor } from '@tiptap/vue-3';
import { computed, useAttrs, watch, watchEffect } from 'vue';
import { Button } from '@/components/ui/button';
import { cn } from '~/lib/utils';

defineOptions({ inheritAttrs: false });

const ALLOWED_LINK_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

const props = withDefaults(defineProps<{
  class?: HTMLAttributes['class'];
  modelValue?: string;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
}>(), {
  disabled: false,
});

const emits = defineEmits<{
  (e: 'update:modelValue', payload: string): void;
}>();

// Deliberately not a declared `blur` emit: vee-validate's componentField
// types onBlur as (e: Event) => void, which TS rejects against a zero-arg
// emit signature. UiInput/UiTextarea sidestep this the same way — onBlur
// just rides along in $attrs like a native listener — so plug it in by hand.
//
// id/aria-* land here too (not on the wrapper div) so they end up on the
// actual focusable/editable surface — the only element a <FormLabel
// for="..."> or a screen reader should ever be pointed at.
const attrs = useAttrs();

function isSafeUrl(url: string): boolean {
  if (url.startsWith('/') || url.startsWith('#')) return true;
  try {
    return ALLOWED_LINK_PROTOCOLS.has(new URL(url, 'https://placeholder.invalid').protocol);
  }
  catch {
    return false;
  }
}

const editor = useEditor({
  content: renderMarkdownToSafeHtml(props.modelValue ?? props.defaultValue ?? ''),
  editable: !props.disabled,
  editorProps: {
    // Tailwind's preflight strips the browser defaults for headings, lists,
    // quotes, hr and links (font-size/weight, markers, indent, color...), so
    // without this every node Tiptap produces renders as plain text — the
    // toolbar toggles the right node, it just looks like nothing happened.
    attributes: {
      class: cn(
        'max-w-none min-h-24 text-sm focus:outline-none',
        '[&_p]:my-1 first:[&_p]:mt-0 last:[&_p]:mb-0',
        '[&_h2]:mt-4 [&_h2]:mb-1 [&_h2]:text-lg [&_h2]:font-semibold first:[&_h2]:mt-0',
        '[&_h3]:mt-3 [&_h3]:mb-1 [&_h3]:text-base [&_h3]:font-semibold first:[&_h3]:mt-0',
        '[&_h4]:mt-2 [&_h4]:mb-1 [&_h4]:text-sm [&_h4]:font-semibold first:[&_h4]:mt-0',
        '[&_ul]:my-1 [&_ul]:list-disc [&_ul]:pl-5',
        '[&_ol]:my-1 [&_ol]:list-decimal [&_ol]:pl-5',
        '[&_blockquote]:border-border [&_blockquote]:text-muted-foreground [&_blockquote]:my-2 [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:italic',
        '[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4',
        '[&_hr]:border-border [&_hr]:my-4',
        '[&_code]:bg-muted [&_code]:rounded [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs',
        '[&_table]:my-2 [&_table]:w-full [&_table]:border-collapse',
        '[&_th]:border-border [&_th]:bg-muted [&_th]:border [&_th]:px-2 [&_th]:py-1 [&_th]:text-left [&_th]:font-semibold',
        '[&_td]:border-border [&_td]:border [&_td]:px-2 [&_td]:py-1',
        '[&_p.is-editor-empty:first-child::before]:text-muted-foreground [&_p.is-editor-empty:first-child::before]:pointer-events-none [&_p.is-editor-empty:first-child::before]:float-left [&_p.is-editor-empty:first-child::before]:h-0 [&_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]',
      ),
    },
  },
  extensions: [
    StarterKit.configure({
      // No code blocks/underline exposed in the toolbar below — keep the
      // schema limited to what's actually reachable, so there's no path for
      // content to end up in a node type this editor never offers.
      codeBlock: false,
      underline: false,
      // Section bodies already have their own title (see SectionEntity.title),
      // so in-body headings are sub-headings only — H1 is reserved for that
      // title, and H5/H6 add depth this editor has no real use for.
      heading: { levels: [2, 3, 4] },
      link: {
        protocols: ['http', 'https', 'mailto'],
        defaultProtocol: 'https',
        HTMLAttributes: { rel: 'noopener noreferrer nofollow', target: '_blank' },
        isAllowedUri: (url, context) => isSafeUrl(url) && context.defaultValidate(url),
      },
    }),
    Placeholder.configure({ placeholder: props.placeholder ?? '' }),
    // Resizing and cell merge/split are deliberately not wired up: colspan/
    // rowspan has no representation in GFM Markdown tables, so letting users
    // merge cells would silently corrupt the layout on the next save/reload.
    TableKit.configure({ table: { resizable: false } }),
  ],
  onUpdate: ({ editor: instance }) => {
    emits('update:modelValue', sanitizeMarkdown(htmlToMarkdown(instance.getHTML())));
  },
  onBlur: ({ event }) => {
    if (typeof attrs.onBlur === 'function') attrs.onBlur(event);
  },
});

watch(() => props.disabled, (disabled) => {
  editor.value?.setEditable(!disabled);
});

watch(() => props.modelValue, (value) => {
  if (!editor.value) return;

  const current = sanitizeMarkdown(htmlToMarkdown(editor.value.getHTML()));
  if ((value ?? '') === current) return;

  editor.value.commands.setContent(renderMarkdownToSafeHtml(value ?? ''), false);
});

watchEffect(() => {
  const dom = editor.value?.view.dom;
  if (!dom) return;

  if (typeof attrs.id === 'string') dom.id = attrs.id;
  else dom.removeAttribute('id');

  if (typeof attrs['aria-describedby'] === 'string') dom.setAttribute('aria-describedby', attrs['aria-describedby']);
  else dom.removeAttribute('aria-describedby');

  dom.setAttribute('aria-invalid', attrs['aria-invalid'] ? 'true' : 'false');
});

const isInvalid = computed(() => !!attrs['aria-invalid']);
const canUndo = computed(() => editor.value?.can().undo() ?? false);
const canRedo = computed(() => editor.value?.can().redo() ?? false);

function isActive(name: string, nodeAttrs?: Record<string, unknown>) {
  return editor.value?.isActive(name, nodeAttrs) ?? false;
}

function setLink() {
  if (!editor.value) return;

  const previousUrl = editor.value.getAttributes('link').href as string | undefined;
  const url = window.prompt('URL', previousUrl ?? 'https://');
  if (url === null) return;

  const chain = editor.value.chain().focus().extendMarkRange('link');
  if (url === '') chain.unsetLink().run();
  else chain.setLink({ href: url }).run();
}
</script>

<template>
  <div
    data-slot="markdown-editor"
    :class="cn(
      'border-input bg-background dark:bg-input/30 rounded-md border shadow-xs transition-[color,box-shadow]',
      'focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-3',
      isInvalid && 'ring-destructive/20 dark:ring-destructive/40 border-destructive',
      disabled && 'cursor-not-allowed opacity-50',
      props.class,
    )"
  >
    <div
      v-if="editor"
      class="border-input flex flex-wrap items-center gap-0.5 border-b p-1"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        :disabled="disabled"
        :class="isActive('bold') && 'bg-accent text-accent-foreground'"
        aria-label="Bold"
        title="Bold"
        @mousedown.prevent
        @click="editor?.chain().focus().toggleBold().run()"
      >
        <Bold />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        :disabled="disabled"
        :class="isActive('italic') && 'bg-accent text-accent-foreground'"
        aria-label="Italic"
        title="Italic"
        @mousedown.prevent
        @click="editor?.chain().focus().toggleItalic().run()"
      >
        <Italic />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        :disabled="disabled"
        :class="isActive('strike') && 'bg-accent text-accent-foreground'"
        aria-label="Strikethrough"
        title="Strikethrough"
        @mousedown.prevent
        @click="editor?.chain().focus().toggleStrike().run()"
      >
        <Strikethrough />
      </Button>

      <div class="bg-border mx-1 h-5 w-px" />

      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        :disabled="disabled"
        :class="isActive('heading', { level: 2 }) && 'bg-accent text-accent-foreground'"
        aria-label="Heading 2"
        title="Heading 2"
        @mousedown.prevent
        @click="editor?.chain().focus().toggleHeading({ level: 2 }).run()"
      >
        <Heading2 />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        :disabled="disabled"
        :class="isActive('heading', { level: 3 }) && 'bg-accent text-accent-foreground'"
        aria-label="Heading 3"
        title="Heading 3"
        @mousedown.prevent
        @click="editor?.chain().focus().toggleHeading({ level: 3 }).run()"
      >
        <Heading3 />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        :disabled="disabled"
        :class="isActive('heading', { level: 4 }) && 'bg-accent text-accent-foreground'"
        aria-label="Heading 4"
        title="Heading 4"
        @mousedown.prevent
        @click="editor?.chain().focus().toggleHeading({ level: 4 }).run()"
      >
        <Heading4 />
      </Button>

      <div class="bg-border mx-1 h-5 w-px" />

      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        :disabled="disabled"
        :class="isActive('bulletList') && 'bg-accent text-accent-foreground'"
        aria-label="Bullet list"
        title="Bullet list"
        @mousedown.prevent
        @click="editor?.chain().focus().toggleBulletList().run()"
      >
        <List />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        :disabled="disabled"
        :class="isActive('orderedList') && 'bg-accent text-accent-foreground'"
        aria-label="Ordered list"
        title="Ordered list"
        @mousedown.prevent
        @click="editor?.chain().focus().toggleOrderedList().run()"
      >
        <ListOrdered />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        :disabled="disabled"
        :class="isActive('blockquote') && 'bg-accent text-accent-foreground'"
        aria-label="Quote"
        title="Quote"
        @mousedown.prevent
        @click="editor?.chain().focus().toggleBlockquote().run()"
      >
        <Quote />
      </Button>

      <div class="bg-border mx-1 h-5 w-px" />

      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        :disabled="disabled"
        :class="isActive('link') && 'bg-accent text-accent-foreground'"
        aria-label="Link"
        title="Link"
        @mousedown.prevent
        @click="setLink"
      >
        <LinkIcon />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        :disabled="disabled"
        aria-label="Horizontal rule"
        title="Horizontal rule"
        @mousedown.prevent
        @click="editor?.chain().focus().setHorizontalRule().run()"
      >
        <Minus />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        :disabled="disabled"
        aria-label="Insert table"
        title="Insert table"
        @mousedown.prevent
        @click="editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()"
      >
        <TableIcon />
      </Button>

      <template v-if="isActive('table')">
        <div class="bg-border mx-1 h-5 w-px" />

        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          :disabled="disabled"
          aria-label="Add column"
          title="Add column"
          @mousedown.prevent
          @click="editor?.chain().focus().addColumnAfter().run()"
        >
          <Columns2PlusRight />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          :disabled="disabled"
          aria-label="Delete column"
          title="Delete column"
          @mousedown.prevent
          @click="editor?.chain().focus().deleteColumn().run()"
        >
          <Columns3 />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          :disabled="disabled"
          aria-label="Add row"
          title="Add row"
          @mousedown.prevent
          @click="editor?.chain().focus().addRowAfter().run()"
        >
          <Rows2PlusBottom />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          :disabled="disabled"
          aria-label="Delete row"
          title="Delete row"
          @mousedown.prevent
          @click="editor?.chain().focus().deleteRow().run()"
        >
          <Rows3 />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          :disabled="disabled"
          aria-label="Delete table"
          title="Delete table"
          @mousedown.prevent
          @click="editor?.chain().focus().deleteTable().run()"
        >
          <Trash2 />
        </Button>
      </template>

      <div class="bg-border mx-1 h-5 w-px" />

      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        :disabled="disabled || !canUndo"
        aria-label="Undo"
        title="Undo"
        @mousedown.prevent
        @click="editor?.chain().focus().undo().run()"
      >
        <Undo2 />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        :disabled="disabled || !canRedo"
        aria-label="Redo"
        title="Redo"
        @mousedown.prevent
        @click="editor?.chain().focus().redo().run()"
      >
        <Redo2 />
      </Button>
    </div>

    <EditorContent
      :editor="editor"
      class="px-3 py-2"
    />
  </div>
</template>
