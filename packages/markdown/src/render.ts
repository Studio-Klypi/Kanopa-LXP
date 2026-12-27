import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import remarkRehype from 'remark-rehype';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeStringify from 'rehype-stringify';

const schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    a: [...(defaultSchema.attributes?.a ?? []), 'target', 'rel'],
  },
};

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  // A bare newline is a CommonMark "soft break" — spec-ambiguous on whether
  // it renders as a space or a line break. Without this, the editor's HTML
  // output collapses it to a space (HTML whitespace rules), so a line break
  // the user actually typed silently disappears. This turns every soft break
  // into a hard one (`<br>`), matching what typing a newline in a WYSIWYG
  // editor should do.
  .use(remarkBreaks)
  // allowDangerousHtml defaults to false: raw HTML is escaped as text, never
  // turned into real nodes, so rehype-sanitize isn't the only thing standing
  // between untrusted Markdown and the DOM.
  .use(remarkRehype)
  .use(rehypeSanitize, schema)
  .use(rehypeStringify);

/**
 * Renders Markdown to HTML that is always safe to insert into the DOM
 * (`v-html`, `innerHTML`, ProseMirror's `setContent`...). Call this even on
 * Markdown that was already sanitized server-side — defense in depth against
 * older rows written before this pipeline existed, or a future schema bug.
 */
export function renderMarkdownToSafeHtml(markdown: string): string {
  return String(processor.processSync(markdown));
}
