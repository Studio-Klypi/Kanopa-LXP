import { unified } from 'unified';
import rehypeParse from 'rehype-parse';
import rehypeRemark from 'rehype-remark';
import { defaultHandlers } from 'hast-util-to-mdast';
import remarkGfm from 'remark-gfm';
import remarkStringify from 'remark-stringify';
import { visit } from 'unist-util-visit';
import type { Paragraph, Root } from 'mdast';

// Stands in for a deliberate blank line (the user pressed Enter twice):
// invisible once rendered, but real text content, so the paragraph survives
// round-tripping instead of being silently dropped (the default behaviour
// for a paragraph with no phrasing content) or blended into the normal gap
// between two blocks. Zero-width rather than a plain/non-breaking space so
// it never collides with real typed content and isn't eaten by `.trim()`
// (which does strip U+00A0).
const BLANK_LINE_MARKER = '\u200B';

function isBlankLinePlaceholder(node: Paragraph): boolean {
  return (
    node.children.length === 1
    && node.children[0]?.type === 'text'
    && node.children[0].value === BLANK_LINE_MARKER
  );
}

/** However many blank lines in a row the user typed, only one survives. */
function collapseConsecutiveBlankLines() {
  return (tree: Root) => {
    visit(tree, 'paragraph', (node, index, parent) => {
      if (!parent || index === undefined || index === 0) return;
      if (!isBlankLinePlaceholder(node)) return;

      const previous = parent.children[index - 1];
      if (previous?.type !== 'paragraph' || !isBlankLinePlaceholder(previous)) return;

      parent.children.splice(index, 1);
      return index;
    });
  };
}

const processor = unified()
  .use(rehypeParse, { fragment: true })
  .use(rehypeRemark, {
    handlers: {
      p: (state, node) =>
        defaultHandlers.p(state, node) ?? {
          type: 'paragraph',
          children: [{ type: 'text', value: BLANK_LINE_MARKER }],
        },
    },
  })
  .use(collapseConsecutiveBlankLines)
  .use(remarkGfm)
  .use(remarkStringify);

/**
 * Converts a Tiptap/ProseMirror HTML fragment (`editor.getHTML()`) back to
 * Markdown. Used by the editor only — always run the result through
 * `sanitizeMarkdown` before trusting or persisting it.
 */
export function htmlToMarkdown(html: string): string {
  return String(processor.processSync(html)).trim();
}
