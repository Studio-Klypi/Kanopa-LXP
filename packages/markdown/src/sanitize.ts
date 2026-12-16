import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkStringify from 'remark-stringify';
import { visit } from 'unist-util-visit';
import type { Root } from 'mdast';

const ALLOWED_LINK_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);
const ALLOWED_IMAGE_PROTOCOLS = new Set(['http:', 'https:']);

const processor = unified().use(remarkParse).use(remarkGfm).use(remarkStringify);

function isSafeUrl(url: string, allowedProtocols: Set<string>): boolean {
  if (url.startsWith('/') || url.startsWith('#')) return true;

  try {
    return allowedProtocols.has(new URL(url, 'https://placeholder.invalid').protocol);
  }
  catch {
    return false;
  }
}

/**
 * Normalizes untrusted Markdown into a safe subset: this is the trust boundary
 * for anything persisted from a client request, regardless of how it was produced.
 *
 * - Raw HTML nodes are dropped entirely. CommonMark lets HTML pass through
 *   untouched (<script>, onerror=...), so this is the #1 injection vector.
 * - Link/image URLs are restricted to a safe protocol allowlist.
 */
export function sanitizeMarkdown(input: string): string {
  const tree = processor.parse(input) as Root;

  visit(tree, 'html', (_node, index, parent) => {
    if (!parent || index === undefined) return;
    parent.children.splice(index, 1);
    return index;
  });

  visit(tree, 'link', (node) => {
    if (!isSafeUrl(node.url, ALLOWED_LINK_PROTOCOLS)) node.url = '#';
  });

  visit(tree, 'image', (node, index, parent) => {
    if (isSafeUrl(node.url, ALLOWED_IMAGE_PROTOCOLS)) return;
    if (!parent || index === undefined) return;
    parent.children.splice(index, 1);
    return index;
  });

  return String(processor.stringify(tree)).trim();
}
