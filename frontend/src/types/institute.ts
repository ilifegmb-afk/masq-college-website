export type SocialPlatform = 'facebook' | 'instagram' | 'linkedin' | 'x' | 'youtube'

export interface SocialLink {
  platform: SocialPlatform
  url: string
}

export interface Address {
  line1: string
  line2?: string
  city: string
  state: string
  postalCode: string
  country: string
}

export interface Institute {
  id: string
  /** URL-safe identifier, used to look the institute up on the backend. */
  slug: string
  name: string
  shortName: string
  /** Slogan shown under the name, e.g. "Learn. Lead. Succeed." */
  tagline: string
  /** Shown in brackets before the city in the header, e.g. "Autonomous". */
  status?: string
  /**
   * Accreditation and affiliation in the header, e.g. 'Accredited with "A" Grade by NAAC | Affiliated to ... University'.
   * May hold several lines (e.g. the sponsoring society first); each is shown on its own line.
   */
  accreditation?: string
  /** Brand colours (hex) from the admin's institute template: the header shows the college name in primary,
   * and the accreditation and location in secondary. */
  colors?: {
    primary?: string
    secondary?: string
  }
  description: string
  logoUrl: string
  /** Icon in the browser tab. Also shown, with the logo, on the loading screen of the next visit (see showBrand). */
  faviconUrl?: string
  address: Address
  contact: {
    phone: string
    email: string
  }
  socials: SocialLink[]
  /** ISO 4217 currency code used when formatting fees and prices. */
  currency: string
  /** BCP 47 locale used when formatting money and dates. */
  locale: string
}
