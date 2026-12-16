import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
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
