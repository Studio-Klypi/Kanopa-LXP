import { unified } from 'unified';
import rehypeParse from 'rehype-parse';
import rehypeRemark from 'rehype-remark';
import remarkGfm from 'remark-gfm';
import remarkStringify from 'remark-stringify';

const processor = unified()
  .use(rehypeParse, { fragment: true })
  .use(rehypeRemark)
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
