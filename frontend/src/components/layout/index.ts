// Page chrome. MainLayout wraps most pages; StandaloneLayout wraps the pages with their own header (Alumni,
// Admission). The headers, nav, footer etc. are internal to them.
export { MainLayout } from './MainLayout'
export type { ScrollState } from './ScrollManager'
export { StandaloneLayout } from './StandaloneLayout'
export type { StandaloneLink } from './StandaloneHeader'
