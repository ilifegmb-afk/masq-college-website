import type { HomeContent } from '@/types/home'
import { founders } from './about/founders'

// Placeholder copy and images - the backend will supply the real homepage content.
// Photos are free Unsplash stock images (Unsplash License) in public/images/; recruiter logos are
// brand SVGs from Simple Icons in public/images/recruiters/.
export const home: HomeContent = {
  // The slider's photos are the admin's Banners (services/homeService.ts getHero); empty until loaded.
  hero: { slides: [] },

  flashNews: {
    label: 'Flash News',
    items: [
      { id: 'fn-admissions', text: 'Admissions open for 2026-27: apply online before 31 December', href: '/admissions' },
      { id: 'fn-exams', text: 'Semester end examinations begin 1 December: download your hall ticket', href: '/examination/hall-ticket' },
      { id: 'fn-fees', text: 'Last date for fee payment extended to 30 November', href: '#notices' },
      { id: 'fn-fest', text: 'Annual Cultural Fest on 15 January 2027: registrations now open', href: '#events' },
      { id: 'fn-scholarship', text: 'Merit scholarship applications are now open', href: '/admissions/scholarships' },
      { id: 'fn-placements', text: 'Campus placement drive with leading tech companies this month', href: '#recruiters' },
    ],
  },

  // The noticeboard card's labels and today's schedule; its two lists come from the backend.
  notices: {
    newLabel: 'New',
    emptyLabel: 'No notices right now.',
    searchLabel: 'Search announcements',
    noMatchLabel: 'No announcements match your search.',
    seeMoreLabel: 'View All',
    showMoreLabel: 'Show more',
    // Placeholder calendar - the backend will supply the real dates.
    today: {
      // Placeholder: the backend will supply the real start of the day order.
      dayOrder: { label: 'day', startDate: '2026-06-01', cycle: 6 },
      emptyLabel: 'No exams today',
      schedules: [
        { id: 'autonomous-nov-2026', title: 'Autonomous Exam', startDate: '2026-11-23', endDate: '2026-12-12' },
        { id: 'cia-1-jan-2027', title: 'CIA I', startDate: '2027-01-25', endDate: '2027-01-30' },
        { id: 'cia-2-mar-2027', title: 'CIA II', startDate: '2027-03-08', endDate: '2027-03-13' },
      ],
    },
    // The lists are the admin's Announcements and Noticeboard (services/noticeService.ts); empty until loaded.
    announcements: {
      title: 'Announcements',
      action: { label: 'All announcements', href: '/announcements' },
      items: [],
    },
    noticeboard: {
      title: 'Noticeboard',
      action: { label: 'Full noticeboard', href: '/noticeboard' },
      // The buttons under the title, one per notice category in the admin (their ids are the admin's values). A notice
      // is listed under its own category's button.
      groups: [
        { id: 'students', label: 'Student' },
        { id: 'staff', label: 'Staff' },
        { id: 'downloads', label: 'Downloads', namedOnly: true },
      ],
      items: [],
    },
  },

  about: {
    title: 'Build Your Career Life.',
    description:
      'A supportive community of teachers and students working together. We focus on strong fundamentals, practical skills and character building.',
    imageUrl: '/images/about/about.jpg',
    videoUrl: 'https://www.youtube.com/',
    features: [
      { id: 'flexible', icon: 'heart', label: 'Flexible classes' },
      { id: 'anywhere', icon: 'book', label: 'Learn from anywhere' },
      { id: 'faculty', icon: 'monitor', label: 'Experienced faculty' },
    ],
  },

  // Placeholder figures - the college (later the admin panel) sets the real numbers each year.
  stats: {
    intro: {
      title: 'Our College at a Glance',
      description: 'A growing community of learners and teachers across arts, science, commerce and management.',
    },
    items: [
      { id: 'students', icon: 'students', value: 1500, suffix: '+', label: 'Students studying' },
      { id: 'faculty', icon: 'faculty', value: 200, suffix: '+', label: 'Faculty members' },
      { id: 'departments', icon: 'departments', value: 11, label: 'Departments' },
      { id: 'programmes', icon: 'programmes', value: 15, suffix: '+', label: 'Programmes offered' },
    ],
  },

  // The same founders as the About page (src/data/about/founders.ts), so they are edited in one place.
  founders: {
    intro: {
      title: 'The People Who Built Our College',
      description: 'A few families gave their land, savings and time in 1982 so that every child of the region could study.',
      action: { label: 'Read their story', href: '/about/founders' },
    },
    items: founders,
  },

  // The facilities shown near the foot of the home page. sports.jpg is a free Unsplash photo by Bandan Mohammed.
  categoriesIntro: {
    title: 'Explore Our Facilities',
    description: 'Library, transport, hostel, sports, prayer hall and more, all to support life on campus.',
  },
  categories: [
    {
      id: 'library',
      label: 'Library',
      description: 'Books, journals and e-resources, with quiet space to read and study.',
      imageUrl: '/images/library/reading.jpg',
      href: '/library',
    },
    {
      id: 'transport',
      label: 'Transport',
      description: 'College buses that bring students to campus from the town and nearby villages.',
      imageUrl: '/images/facilities/college-bus.jpg',
      href: '/student-corner/transport',
    },
    {
      id: 'hostel',
      label: 'Hostel',
      description: 'A safe and comfortable home on campus, with common rooms for study and rest.',
      imageUrl: '/images/student-corner/womens-hostel-lounge.jpg',
      href: '/student-corner/womens-hostel',
    },
    {
      id: 'sports',
      label: 'Sports',
      description: 'Indoor and outdoor games, coaching and tournaments for every student.',
      imageUrl: '/images/facilities/sports.jpg',
      href: '/student-corner',
    },
    {
      id: 'prayer-hall',
      label: 'Prayer Hall',
      description: 'A calm, clean place set apart for daily prayers and quiet reflection.',
      imageUrl: '/images/student-corner/womens-prayer-rug.jpg',
      href: '/student-corner/womens-prayer-hall',
    },
    {
      id: 'cafeteria',
      label: 'Cafeteria',
      description: 'Fresh and affordable meals and refreshments through the college day.',
      imageUrl: '/images/student-corner/cafeteria-hall.jpg',
      href: '/student-corner/cafeteria',
    },
  ],

  // Shown beside the noticeboard. Each tab's title is its tab label.
  vision: {
    intro: {
      title: 'Vision & Mission',
      action: { label: 'Read more', href: '/about/vision-mission' },
    },
    tabs: [
      {
        id: 'vision',
        title: 'Vision',
        summary: 'Education to Women is Education to Society.',
        imageUrl: '/images/vision/vision.jpg',
      },
      {
        id: 'mission',
        title: 'Mission',
        summary: 'We engage the students to excel in academics and empower them with competency to emerge as leaders with high ethical values to build a better society.',
        imageUrl: '/images/vision/mission.jpg',
      },
    ],
  },

  // The stacking cards. Media Coverage and Achievements link to pages that do not exist yet.
  programs: {
    intro: {
      title: 'Campus Highlights',
      highlight: 'Highlights',
      description: 'A word from our Principal, the college in the news, and what our students and staff have achieved.',
    },
    ctaLabel: 'Read more',
    items: [
      {
        id: 'principals-desk',
        label: "Principal's Desk",
        title: 'Education That Builds Confident, Responsible Citizens',
        description: 'For over four decades we have helped young people from every background discover their abilities. Read the message from our Principal, Dr. S. Mohamed Rafi.',
        imageUrl: '/images/highlights/principal.jpg',
        href: '/about/leadership',
        ctaLabel: 'Read the message',
      },
      {
        id: 'media-coverage',
        label: 'Media Coverage',
        title: 'Our College in the News',
        // Placeholder wording: replace it with the real reports once the college has them.
        description: 'Newspapers have reported on our Annual Cultural Fest, the Science Exhibition, university ranks won by our students and our community outreach in the district.',
        imageUrl: '/images/highlights/award.jpg',
        href: '/media-coverage',
        ctaLabel: 'View coverage',
      },
      {
        id: 'achievements',
        label: 'Achievements',
        title: 'Awards, University Ranks and Placements',
        // Placeholder wording: confirm the award and its year with the college before the site goes live.
        description: 'The District Collector presented our college an award for its work under the Swachh Bharat (Clean India) Mission, along with university rank holders, sports and cultural prizes, and students placed with leading companies.',
        imageUrl: '/images/highlights/achievements-award.jpg',
        href: '/achievements',
        ctaLabel: 'See achievements',
      },
    ],
  },

  news: {
    intro: {
      title: 'News & Updates',
      action: { label: 'Browse all posts', href: '/news' },
    },
    ctaLabel: 'Read more',
    items: [
      {
        id: 'post-1',
        title: 'Admissions for the New Academic Year are Now Open',
        excerpt: 'Applications are being accepted across all undergraduate programs.',
        imageUrl: '/images/news/post-1.jpg',
        href: '/news/admissions-open',
      },
      {
        id: 'post-2',
        title: 'Students Shine at the Inter-College Science Exhibition',
        excerpt: 'Our teams took home several awards for innovative projects.',
        imageUrl: '/images/news/post-2.jpg',
        href: '/news/science-exhibition',
      },
      {
        id: 'post-3',
        title: 'New Computer Lab Inaugurated on Campus',
        excerpt: 'The lab adds modern workstations for practical sessions.',
        imageUrl: '/images/news/post-3.jpg',
        href: '/news/new-computer-lab',
      },
    ],
  },

  events: {
    intro: {
      title: 'Our Events',
      action: { label: 'All Events', href: '/events' },
    },
    // The events come from data/events.ts (see services/homeService).
    items: [],
  },

  testimonialsIntro: {
    title: 'What Our Alumni Says',
    highlight: 'Alumni',
    description: 'Our graduates share how their years on campus shaped their careers and lives.',
  },
  testimonials: [
    {
      id: 't1',
      name: 'Arun Kumar',
      role: 'Alumnus',
      details: 'B.Sc Computer Science, Class of 2025',
      quote: 'The faculty pushed me to think independently, and the labs gave me real project experience before I graduated.',
      avatarUrl: '/images/testimonials/t1.jpg',
      rating: 5,
    },
    {
      id: 't2',
      name: 'Divya Ramesh',
      role: 'Alumna',
      details: 'B.Com, Class of 2024',
      quote: 'Supportive teachers and a friendly campus made the three years fly by. I felt prepared for my first job.',
      avatarUrl: '/images/testimonials/t2.jpg',
      rating: 5,
    },
    {
      id: 't3',
      name: 'Syed Imran',
      role: 'Alumnus',
      details: 'BBA, Class of 2025',
      quote: 'Group projects and guest sessions taught me skills no textbook could. Highly recommended.',
      avatarUrl: '/images/testimonials/t3.jpg',
      rating: 4,
    },
    {
      id: 't4',
      name: 'Vignesh Balaji',
      role: 'Alumnus',
      details: 'B.Com, Class of 2018',
      quote: 'The guidance and mock interviews from my teachers helped me clear my bank exams and start my career in banking.',
      avatarUrl: '/images/testimonials/t4.jpg',
      rating: 5,
    },
    {
      id: 't5',
      name: 'Nisha Parveen',
      role: 'Alumna',
      details: 'Class of 2022',
      quote: 'The alumni network and placement support opened doors I did not know existed.',
      avatarUrl: '/images/testimonials/t5.jpg',
      rating: 5,
    },
    {
      id: 't6',
      name: 'Sneha Mohan',
      role: 'Alumna',
      details: 'B.A English, Class of 2026',
      quote: 'Clubs, fests and workshops balanced my studies perfectly. I grew in confidence every semester.',
      avatarUrl: '/images/testimonials/t6.jpg',
      rating: 4,
    },
    // Only the first six are shown on the home page; the rest are counted in the "+N" link to the alumni page.
    // These have no photo yet, so they show initials.
    {
      id: 't7',
      name: 'Ayesha Fathima',
      role: 'Alumna',
      details: 'M.Sc Mathematics, Class of 2021',
      quote: 'The research projects in my final year led straight to my first job in a pharmaceutical lab.',
      rating: 5,
    },
    {
      id: 't8',
      name: 'Karthik Raja',
      role: 'Alumnus',
      details: 'B.Com, Class of 2020',
      quote: 'Mentors here still guide me years after graduation. The bond with the college stays for life.',
      rating: 5,
    },
    {
      id: 't9',
      name: 'Mohamed Irfan',
      role: 'Alumnus',
      details: 'BCA, Class of 2019',
      quote: 'Coding clubs and hackathons on campus gave me the confidence to start my own software company.',
      rating: 5,
    },
    {
      id: 't10',
      name: 'Priya Lakshmi',
      role: 'Alumna',
      details: 'B.A English, Class of 2022',
      quote: 'The literary association and debates shaped how I speak and write in my work today.',
      rating: 4,
    },
  ],
  testimonialsLink: { label: 'See all alumni', href: '/alumni' },

  // Placeholder recruiters (tech companies). Replace with the companies that actually hire from the college.
  recruiters: {
    intro: {
      title: 'Our Recruiters',
      description: 'Leading technology companies visit our campus and hire our graduates every year.',
    },
    items: [
      { id: 'tcs', name: 'TCS', logoUrl: '/images/recruiters/tcs.svg' },
      { id: 'infosys', name: 'Infosys', logoUrl: '/images/recruiters/infosys.svg' },
      { id: 'wipro', name: 'Wipro', logoUrl: '/images/recruiters/wipro.svg' },
      { id: 'hcl', name: 'HCLTech', logoUrl: '/images/recruiters/hcl.svg' },
      { id: 'accenture', name: 'Accenture', logoUrl: '/images/recruiters/accenture.svg' },
      { id: 'zoho', name: 'Zoho', logoUrl: '/images/recruiters/zoho.svg' },
      { id: 'google', name: 'Google', logoUrl: '/images/recruiters/google.svg' },
      { id: 'sap', name: 'SAP', logoUrl: '/images/recruiters/sap.svg' },
      { id: 'intel', name: 'Intel', logoUrl: '/images/recruiters/intel.svg' },
      { id: 'paytm', name: 'Paytm', logoUrl: '/images/recruiters/paytm.svg' },
      { id: 'razorpay', name: 'Razorpay', logoUrl: '/images/recruiters/razorpay.svg' },
      { id: 'swiggy', name: 'Swiggy', logoUrl: '/images/recruiters/swiggy.svg' },
    ],
  },

  // Heading above the gallery strip: a title only.
  galleryIntro: { title: 'Our Achievements', highlight: 'Achievements' },
  gallery: [
    { id: 'a1', imageUrl: '/images/achievements/a1.webp', alt: 'A student receiving a trophy on stage' },
    { id: 'a2', imageUrl: '/images/achievements/a2.webp', alt: 'Sports team celebrating with the winners trophy' },
    { id: 'a3', imageUrl: '/images/achievements/a3.webp', alt: 'Athletes celebrating a gold medal on the track' },
    { id: 'a4', imageUrl: '/images/achievements/a4.webp', alt: 'Dance team holding the cultural festival shield' },
    { id: 'a5', imageUrl: '/images/achievements/a5.webp', alt: 'University rank holders in graduation gowns with certificates' },
    { id: 'a6', imageUrl: '/images/achievements/a6.webp', alt: 'A student receiving the Best Project Award at an exhibition' },
  ],

  partners: {
    title: 'Trusted by Our Affiliations and Partners',
    items: [
      { id: 'p1', name: 'Affiliated University' },
      { id: 'p2', name: 'Industry Partner' },
      { id: 'p3', name: 'Research Partner' },
      { id: 'p4', name: 'Training Partner' },
      { id: 'p5', name: 'Alumni Network' },
    ],
  },
}
