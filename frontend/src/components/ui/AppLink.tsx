import type { AnchorHTMLAttributes } from 'react'
import { Link } from 'react-router'

type AppLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string
  /** Opens in a new tab (the backend sets it for links to other websites, and where the admin chose it). */
  newTab?: boolean
}

/**
 * A link for any href the backend sends. Paths inside the site ("/academics/...") switch pages
 * without reloading; everything else (https:, mailto:, tel:, "#...") is a normal anchor.
 */
export function AppLink({ href, newTab, ...rest }: AppLinkProps) {
  const isInternal = href.startsWith('/') && !href.startsWith('//')
  const tab = newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {}
  return isInternal ? <Link to={href} {...tab} {...rest} /> : <a href={href} {...tab} {...rest} />
}
