import { useMemo } from 'react'
import DOMPurify from 'dompurify'
import { cn } from '@/lib'

/** What is kept of the admin editor's HTML: text formatting, headings, lists, quotes and links. */
const ALLOWED_TAGS = [
  'p', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'b', 'em', 'i', 'u', 's', 'mark', 'sub', 'sup', 'code',
  'a', 'ul', 'ol', 'li', 'blockquote', 'hr',
]
const ALLOWED_ATTR = ['href', 'target', 'rel']

/**
 * Text written in the admin's editor (HTML), shown in the site's style (the rich-text utility in index.css). It is
 * cleaned first (DOMPurify): scripts, styles, event attributes and javascript: links are removed, so only formatting
 * reaches the page. Its headings move two levels down (h1 to h3...), under the page's own title and panel heading.
 */
export function RichText({ html, className }: { html: string; className?: string }) {
  const clean = useMemo(
    () =>
      DOMPurify.sanitize(html, { ALLOWED_TAGS, ALLOWED_ATTR }).replace(
        /<(\/?)h([1-6])\b/g,
        (_, slash: string, level: string) => `<${slash}h${Math.min(Number(level) + 2, 6)}`,
      ),
    [html],
  )

  return <div className={cn('rich-text', className)} dangerouslySetInnerHTML={{ __html: clean }} />
}
