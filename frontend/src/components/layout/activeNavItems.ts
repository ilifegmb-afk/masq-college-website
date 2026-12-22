import type { NavItem } from '@/types/navigation'

interface PageLocation {
  pathname: string
  search: string
  hash: string
}

/** The link's path with its query and #section apart, or nothing for links that leave the site. */
function parse(href: string | undefined) {
  if (!href?.startsWith('/') || href.startsWith('//')) return undefined
  const { pathname, search, hash } = new URL(href, 'http://site')
  return { path: pathname.replace(/(.)\/$/, '$1'), search, hash }
}

const firstPart = (path: string) => path.split('/')[1]

/**
 * The menu entries to highlight for the open page: the entry that links to it and the entries it sits under. When
 * several fit, the closest link wins (/about/history over /about), then the first in the menu, so only one top entry
 * is ever highlighted. A page with no link of its own (e.g. one event) highlights just the top entry of its part of
 * the site: the one with the most links there.
 */
export function activeNavItems(items: NavItem[], { pathname, search, hash }: PageLocation): Set<NavItem> {
  const page = pathname.replace(/(.)\/$/, '$1')
  let best: NavItem[] = []
  let bestLength = 0
  // How many links each top entry has to the page's part of the site.
  const samePart = new Map<NavItem, number>()

  const visit = (item: NavItem, above: NavItem[]) => {
    const trail = [...above, item]
    const link = parse(item.href)
    if (link) {
      const samePage = link.path === page
      const inside = link.path !== '/' && page.startsWith(`${link.path}/`)
      // A link to a #section or a ?filter counts only while exactly that is open.
      const exact = (!link.search || link.search === search) && (!link.hash || link.hash === hash)
      const length = link.path.length + link.search.length + link.hash.length
      if ((samePage || inside) && exact && length > bestLength) {
        best = trail
        bestLength = length
      }
      if (firstPart(link.path) === firstPart(page)) samePart.set(trail[0], (samePart.get(trail[0]) ?? 0) + 1)
    }
    item.children?.forEach((child) => visit(child, trail))
  }
  items.forEach((item) => visit(item, []))

  if (best.length === 0) {
    // The top entry with the most of them (sort keeps the menu's order for equals).
    const [closest] = [...samePart].sort((a, b) => b[1] - a[1])
    if (closest) best = [closest[0]]
  }
  return new Set(best)
}
