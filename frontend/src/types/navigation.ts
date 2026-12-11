import type { LinkItem } from './common'

/** A menu entry. Entries with `children` render as dropdowns (nesting is unlimited). */
export interface NavItem {
  id: string
  label: string
  href?: string
  /** Opens in a new tab, e.g. "Apply Online", which opens the Admission page (/admission) beside the site. */
  newTab?: boolean
  badge?: string
  children?: NavItem[]
  /** Shows a search box above the children, for long flat lists such as departments. */
  searchable?: boolean
  /**
   * On wide screens, opens a full menu panel instead of a dropdown (the children are still used by the phone menu).
   * "academics" opens the Academics panel (see Navigation.academicsPanel).
   */
  panel?: 'academics'
}

/** A department in the Academics menu. */
export interface PanelDepartment {
  id: string
  label: string
  href: string
  /** Small PNG icon shown beside the name. */
  iconUrl?: string
  /** A short line under the name, e.g. the levels it teaches: "UG · PG · Ph.D." */
  meta?: string
  /** Which of `departmentFilters` it belongs to, e.g. "aided". */
  filterId?: string
}

/** A programme card in the Academics menu. */
export interface PanelProgramme {
  id: string
  /** Short form, e.g. "B.Sc." */
  code: string
  /** Full name, e.g. "Bachelor of Science" */
  name: string
  href: string
  imageUrl?: string
}

/** The Academics menu panel: departments in groups on the left, programmes by degree on the right, quick links below. */
export interface AcademicsPanelContent {
  /** Name of the panel for screen readers, e.g. "Academics". Not shown on screen. */
  title: string
  departmentsLabel: string
  /** Departments in groups, e.g. Arts, Science and Languages. */
  departmentGroups: { id: string; label: string; items: PanelDepartment[] }[]
  /** Buttons beside the Departments label that show one kind of department at a time, e.g. Aided, Self-Finance. */
  departmentFilters: { id: string; label: string }[]
  programmesLabel: string
  /** Programmes by degree; each group is one tab, e.g. UG. */
  programmeGroups: { id: string; label: string; items: PanelProgramme[] }[]
  /** The last tile of the programme grid, e.g. "View all programmes". */
  allProgrammes: LinkItem
  /** Quick links along the bottom of the panel. */
  links: LinkItem[]
}

export type LoginIconName = 'student' | 'staff'

/** One way to sign in, e.g. the student portal. */
export interface LoginOption extends LinkItem {
  id: string
  icon: LoginIconName
  /** What the portal is for, e.g. "Marks, attendance and fees". */
  description?: string
}

/** The Login button and the choices shown in its popup. */
export interface LoginMenu {
  label: string
  options: LoginOption[]
}

export type QuickLinkIconName =
  | 'results'
  | 'hallTicket'
  | 'calendar'
  | 'fees'
  | 'scholarship'
  | 'library'
  | 'eResources'
  | 'placement'
  | 'hostel'
  | 'transport'
  | 'alumni'
  | 'naac'
  | 'contact'

/** A shortcut in the Quick Links popup, e.g. Results. */
export interface QuickLink extends LinkItem {
  id: string
  icon: QuickLinkIconName
}

/** The Quick Links button in the header and the shortcuts shown in its popup (with the Login choices above them). */
export interface QuickLinksMenu {
  label: string
  links: QuickLink[]
}

/** The "Admissions open" mascot fixed in the corner of every page, holding a sign. */
export interface AdmissionBadgeContent {
  /** First line of the sign, e.g. "Admissions Open". Keep it short: it is squeezed to fit the sign. */
  title: string
  /** Second line of the sign, e.g. "2026-27". */
  subtitle?: string
  /** The call to action in the speech bubble on hover, e.g. "Apply Now". */
  label: string
  href: string
}

/** The "Live now" pill above the admissions owl: something happening on campus right now (an event, a webcast). */
export interface LiveBadgeContent {
  /** Small label beside the pulsing dot, e.g. "Live Now". */
  label: string
  /** What is live, e.g. "Annual Cultural Fest". Shown in one line; long text is cut with an ellipsis. */
  title: string
  /** Optional second line, e.g. "Auditorium · Day 2". */
  subtitle?: string
  /** Where "Watch" / "Join" goes. Links to other websites open in a new tab. */
  href: string
  /** The call to action on the pill, e.g. "Watch". */
  cta: string
}

/**
 * The header designs on offer, chosen from the Home menu. All show the accreditation logos (NIRF, NAAC).
 * "topbar" - top bar with the shortcut links above a header without them, name centred.
 * "gradient" - no top bar; a gradient strip, with the shortcut links inside the header after the logos, name centred.
 * "left" - like "gradient", with the college name aligned left.
 * "logos" - currently the same as "gradient".
 */
export type HeaderLayout = 'topbar' | 'gradient' | 'left' | 'logos'

/** An accreditation or ranking body shown in the header, e.g. NAAC. */
export interface HeaderLogo extends LinkItem {
  /** The official logo file. Without it the name is shown in a round badge. */
  imageUrl?: string
}

export interface Navigation {
  main: NavItem[]
  /** Login button at the right end of the menu; it opens a popup listing `options`. */
  login: LoginMenu
  /** Quick Links button beside the header button; its popup shows the login choices and these shortcuts. */
  quickLinks: QuickLinksMenu
  /** The floating admissions badge. Leave it out to hide the badge (e.g. once admissions close). */
  admissionBadge?: AdmissionBadgeContent
  /** The floating "Live now" pill above the owl. Leave it out when nothing is live. */
  liveBadge?: LiveBadgeContent
  /** Highlighted button at the right of the header, e.g. Admission. Links to other websites open in a new tab. */
  headerAction: LinkItem
  /** Shortcut links at the right of the slim top bar above the header, e.g. IQAC, NIRF, Alumni, Grievance. */
  topBarLinks: LinkItem[]
  /** Logos shown one at a time in the header. */
  headerLogos: HeaderLogo[]
  /** Contents of the Academics menu panel (the main-menu entry with `panel: 'academics'`). */
  academicsPanel: AcademicsPanelContent
}
