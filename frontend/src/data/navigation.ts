import type { Navigation, NavItem, PanelDepartment } from '@/types/navigation'
import { courses, degrees, departmentCategories, departments, programmes, streams } from './academics'
import { applyOnline } from './admissions'

// "/#..." links scroll to sections on the home page; the rest are pages.

// Academics > Departments lists every department. The backend will send this list already filled in.
const departmentLinks: NavItem[] = departments.map((department) => ({
  id: `department-${department.slug}`,
  label: department.name,
  href: `/academics/departments/${department.slug}`,
}))

// The Academics menu panel. The backend will send these lists already grouped.

/** The levels a department teaches, in degree order, e.g. "UG · PG · Research" */
const levelsOf = (departmentId: string) =>
  degrees
    .filter((degree) =>
      courses.some(
        (course) =>
          course.departmentId === departmentId &&
          programmes.find((programme) => programme.id === course.programmeId)?.degreeId === degree.id,
      ),
    )
    .map((degree) => degree.code)
    .join(' · ')

const toPanelDepartment = (department: (typeof departments)[number]): PanelDepartment => ({
  id: department.id,
  label: department.name,
  href: `/academics/departments/${department.slug}`,
  iconUrl: department.iconUrl,
  meta: levelsOf(department.id) || undefined,
  filterId: department.category,
})

export const navigation: Navigation = {
  main: [
    {
      id: 'home',
      label: 'Home',
      // Each choice opens the home page with that header design (see useHeaderLayout).
      children: [
        { id: 'home-topbar', label: 'Header 1 - Top Bar', href: '/?header=topbar' },
        { id: 'home-gradient', label: 'Header 2 - Gradient Bar', href: '/?header=gradient' },
        { id: 'home-left', label: 'Header 3 - Left Title', href: '/?header=left' },
        // { id: 'home-logos', label: 'Header 4 - Center Title', href: '/?header=logos' },
      ],
    },
    {
      id: 'about',
      label: 'About',
      children: [
        { id: 'about-us', label: 'About Us', href: '/about' },
        { id: 'founders', label: 'Founders', href: '/about/founders' },
        { id: 'vision', label: 'Vision & Mission', href: '/about/vision-mission' },
        { id: 'leadership', label: 'Leadership', href: '/about/leadership' },
        { id: 'faculty', label: 'Faculty', href: '/about/faculty' },
        { id: 'contact', label: 'Contact Us', href: '/contact' },
      ],
    },
    {
      id: 'academics',
      label: 'Academics',
      // Wide screens open the Academics panel (academicsPanel below); the phone menu lists these children.
      panel: 'academics',
      children: [
        {
          id: 'programs',
          label: 'Programs',
          children: [
            { id: 'undergraduate', label: 'Undergraduate (UG)', href: '/academics/programmes/ug' },
            { id: 'postgraduate', label: 'Postgraduate (PG)', href: '/academics/programmes/pg' },
            { id: 'doctoral', label: 'Research', href: '/academics/programmes/phd' },
          ],
        },
        { id: 'departments', label: 'Departments', searchable: true, children: departmentLinks },
        { id: 'calendar', label: 'Academic Calendar', href: '/academics/calendar' },
      ],
    },
    {
      id: 'admissions',
      label: 'Admissions',
      children: [
        { id: 'admission-guidance', label: 'Admission Guidance', href: '/admissions' },
        { id: 'programmes-offered', label: 'Programmes Offered', href: '/admissions/programmes' },
        { id: 'eligibility', label: 'Eligibility Criteria', href: '/admissions/eligibility' },
        { id: 'fee-structure', label: 'Fee Structure', href: '/admissions/fees' },
        { id: 'general-instructions', label: 'General Instructions', href: '/admissions/instructions' },
        { id: 'apply', ...applyOnline, badge: 'New' },
        { id: 'scholarships', label: 'Scholarships', href: '/admissions/scholarships' },
      ],
    },
    {
      id: 'examination',
      label: 'Examination',
      children: [
        { id: 'exam-timetable', label: 'Exam Timetable', href: '/examination' },
        { id: 'hall-ticket', label: 'Hall Ticket', href: '/examination/hall-ticket' },
        { id: 'results', label: 'Results', href: '/examination/results' },
        { id: 'revaluation', label: 'Revaluation', href: '/examination/revaluation' },
      ],
    },
    {
      id: 'research',
      label: 'Research',
      children: [
        { id: 'research-centres', label: 'Centres of Research', href: '/research' },
        { id: 'research-about', label: 'About the Research Centre', href: '/research/about' },
        { id: 'research-dean', label: 'Dean of Research', href: '/research/dean' },
        { id: 'research-guides', label: 'Ph.D. Guides', href: '/research/guides' },
        { id: 'research-products', label: 'Research Products', href: '/research/products' },
        { id: 'research-gallery', label: 'Gallery', href: '/research/gallery' },
        { id: 'research-certificates', label: 'Certificates', href: '/research/certificates' },
      ],
    },
    {
      id: 'library',
      label: 'Library',
      children: [
        { id: 'library-general', label: 'General Details', href: '/library' },
        { id: 'library-faculty', label: 'Faculty', href: '/library/faculty' },
        { id: 'library-catalogue', label: 'Books Catalogue', href: '/library/catalogue' },
        { id: 'library-journals', label: 'Journals', href: '/library/journals' },
        { id: 'library-e-resources', label: 'E-Resources', href: '/library/e-resources' },
      ],
    },
    {
      id: 'student-corner',
      label: 'Student Corner',
      children: [
        { id: 'student-facilities', label: 'Student Facilities', href: '/student-corner' },
        { id: 'cafeteria', label: 'Cafeteria', href: '/student-corner/cafeteria' },
        { id: 'mens-hostel', label: 'Hostel for Men', href: '/student-corner/mens-hostel' },
        { id: 'womens-hostel', label: 'Hostel for Women', href: '/student-corner/womens-hostel' },
        { id: 'womens-prayer-hall', label: 'Prayer Hall for Women', href: '/student-corner/womens-prayer-hall' },
        { id: 'mens-prayer-hall', label: 'Prayer Hall for Men', href: '/student-corner/mens-prayer-hall' },
        { id: 'transport', label: 'Transport', href: '/student-corner/transport' },
        { id: 'communication-lab', label: 'Communication Lab', href: '/student-corner/communication-lab' },
      ],
    },
    {
      id: 'placement',
      label: 'Placement',
      children: [
        { id: 'placement-general', label: 'General Details', href: '/placement' },
        { id: 'placement-head', label: 'Placement Office Head', href: '/placement/head' },
        { id: 'placement-faculty', label: 'Placement Office Faculty', href: '/placement/faculty' },
        { id: 'placement-drives', label: 'Upcoming Recruitment', href: '/placement/drives' },
        { id: 'placement-eligibility', label: 'Placement Eligibility', href: '/placement/eligibility' },
        { id: 'placement-recruiters', label: 'Our Recruiters', href: '/placement/recruiters' },
      ],
    },
    {
      id: 'iqac',
      label: 'IQAC',
      children: [
        { id: 'iqac-home', label: 'IQAC', href: '/iqac' },
        { id: 'iqac-members', label: 'IQAC Members', href: '/iqac/members' },
        { id: 'naac', label: 'NAAC', href: '/iqac/naac' },
        { id: 'nirf', label: 'NIRF', href: '/iqac/nirf' },
        { id: 'aishe', label: 'AISHE', href: '/iqac/aishe' },
        { id: 'aqar', label: 'AQAR', href: '/iqac/aqar' },
      ],
    },
    {
      id: 'alumni',
      label: 'Alumni',
      children: [
        { id: 'alumni-about', label: 'About Alumni Network', href: '/alumni' },
        { id: 'alumni-events', label: 'Alumni Events', href: '/alumni#events' },
        { id: 'alumni-chapters', label: 'Alumni Chapters', href: '/alumni#chapters' },
        { id: 'alumni-notable', label: 'Notable Alumni', href: '/alumni#notable' },
        { id: 'alumni-register', label: 'Register as Alumni', href: '/alumni#register' },
      ],
    },
    {
      id: 'campus',
      label: 'Campus Life',
      children: [
        { id: 'events', label: 'Events', href: '/events' },
        { id: 'announcements', label: 'Announcements', href: '/announcements' },
        { id: 'gallery', label: 'Gallery', href: '/#gallery' },
        { id: 'facilities', label: 'Facilities', href: '/campus/facilities' },
      ],
    },
  ],
  // Portal addresses are placeholders (".example" is a reserved, non-working domain).
  login: {
    label: 'Login',
    options: [
      {
        id: 'student',
        icon: 'student',
        label: 'Student Login',
        description: 'Marks, attendance, hall ticket and fee payments',
        href: 'https://portal.masqcollege.example/student',
      },
      {
        id: 'staff',
        icon: 'staff',
        label: 'Staff Login',
        description: 'Attendance, marks entry, leave and circulars',
        href: 'https://portal.masqcollege.example/staff',
      },
    ],
  },
  // Shortcuts to the pages visitors look for most. They all point to pages of this site.
  quickLinks: {
    label: 'Quick Links',
    links: [
      { id: 'results', icon: 'results', label: 'Results', href: '/examination/results' },
      { id: 'hall-ticket', icon: 'hallTicket', label: 'Hall Ticket', href: '/examination/hall-ticket' },
      { id: 'calendar', icon: 'calendar', label: 'Academic Calendar', href: '/academics/calendar' },
      { id: 'fees', icon: 'fees', label: 'Fee Structure', href: '/admissions/fees' },
      { id: 'scholarships', icon: 'scholarship', label: 'Scholarships', href: '/admissions/scholarships' },
      { id: 'library', icon: 'library', label: 'Library Catalogue', href: '/library/catalogue' },
      { id: 'e-resources', icon: 'eResources', label: 'E-Resources', href: '/library/e-resources' },
      { id: 'placement', icon: 'placement', label: 'Placement Drives', href: '/placement/drives' },
      { id: 'hostel', icon: 'hostel', label: 'Hostels', href: '/student-corner/mens-hostel' },
      { id: 'transport', icon: 'transport', label: 'Transport', href: '/student-corner/transport' },
      { id: 'alumni', icon: 'alumni', label: 'Alumni', href: '/alumni' },
      { id: 'naac', icon: 'naac', label: 'NAAC', href: '/iqac/naac' },
      { id: 'contact', icon: 'contact', label: 'Contact Us', href: '/contact' },
    ],
  },
  // The owl mascot with its sign in the bottom-left corner. Remove it once admissions close.
  admissionBadge: { title: 'Admissions Open', subtitle: '2026-27', label: 'Apply Now', href: '/admissions' },
  // The "Live now" pill above the owl. Remove it when nothing is live. It links straight to the live stream's own page
  // (/videos/<video id>), where the stream starts playing, not to the list of live videos.
  liveBadge: { label: 'Live Now', title: 'Graduation Day 2026', subtitle: 'Main Auditorium · Day 2', cta: 'Watch', href: '/videos/graduation-day-2026-live' },
  headerAction: { label: 'Admission', href: '/admissions' },
  academicsPanel: {
    title: 'Academics',
    departmentsLabel: 'Departments',
    // Departments by stream (Arts, Science, Languages). The panel adds an "All" button (the default) in front of the
    // Aided / Self-Finance buttons, which show one kind at a time.
    departmentGroups: streams.map((stream) => ({
      id: stream.id,
      label: stream.name,
      items: departments.filter((department) => department.stream === stream.id).map(toPanelDepartment),
    })),
    departmentFilters: departmentCategories.map((category) => ({ id: category.id, label: category.name })),
    programmesLabel: 'Programmes',
    programmeGroups: degrees.map((degree) => ({
      id: degree.id,
      label: degree.code,
      items: programmes
        .filter((programme) => programme.degreeId === degree.id)
        .map((programme) => ({
          id: programme.id,
          code: programme.code,
          name: programme.name,
          href: `/academics/programmes/${degree.id}`,
          imageUrl: programme.imageUrl,
        })),
    })),
    allProgrammes: { label: 'View all programmes', href: '/academics/programmes' },
    links: [
      { label: 'Academic Calendar', href: '/academics/calendar' },
      { label: 'Examination', href: '/examination' },
      { label: 'Library', href: '/library' },
      { label: 'Research', href: '/research' },
    ],
  },
  // Shown one at a time, in this order. Logo files from Wikipedia.
  headerLogos: [
    { label: 'NIRF', href: '/iqac/nirf', imageUrl: '/images/accreditation/nirf.png' },
    { label: 'NAAC', href: '/iqac/naac', imageUrl: '/images/accreditation/naac.png' },
  ],
  // Links in the top bar above the header. The Grievance page does not exist yet.
  topBarLinks: [
    { label: 'IQAC', href: '/iqac' },
    { label: 'NIRF', href: '/iqac/nirf' },
    { label: 'NAAC', href: '/iqac/naac' },
    { label: 'Alumni', href: '/alumni' },
    { label: 'Grievance', href: '/grievance' },
    { label: 'RTI', href: '/rti' },
    { label: 'Contact Us', href: '/contact' },
    { label: 'ERP Login', href: '/grievance' },
  ],
}
