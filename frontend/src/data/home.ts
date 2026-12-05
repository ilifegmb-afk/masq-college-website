import type { HomeContent } from '@/types/home'
import { founders } from './about/founders'

// Placeholder copy and images - the backend will supply the real homepage content.
// Photos are free Unsplash stock images (Unsplash License) in public/images/; recruiter logos are
// brand SVGs from Simple Icons in public/images/recruiters/.
export const home: HomeContent = {
  hero: {
    // Slide photos are stock images from Unsplash (free under the Unsplash License), stored in
    // public/images/hero/ as WebP (1920 x 900). Replace with the college's own photos once the backend provides them.
    //   admissions: Indian college students, New Delhi - Sanket Mishra
    //   excellence: Maharaja Sayajirao University of Baroda, Gujarat - Vardhan Halwai
    //   campus:     campus building and lawn (location not labelled on Unsplash) - Shashank Raghuvanshi
    slides: [
      { id: 'admissions', imageUrl: '/images/hero/admissions.webp', alt: 'Students walking together on campus' },
      { id: 'excellence', imageUrl: '/images/hero/excellence.webp', alt: 'A heritage college building' },
      { id: 'campus', imageUrl: '/images/hero/campus.webp', alt: 'The campus building and its lawn' },
    ],
  },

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

  // Placeholder notices. Attachment urls are examples; the backend will supply real file links.
  notices: {
    newLabel: 'New',
    emptyLabel: 'No notices right now.',
    searchLabel: 'Search notices',
    noMatchLabel: 'No notices match your search.',
    allLabel: 'All',
    announcements: {
      title: 'Announcements',
      action: { label: 'All announcements', href: '/announcements' },
      items: [
        {
          id: 'admissions-2026-27',
          title: 'Admissions open for 2026-27 undergraduate programs',
          tag: 'Admissions',
          description: 'Online applications for all undergraduate programmes are open until 31 December. Download the prospectus for courses, eligibility and fees.',
          date: '2026-11-12',
          isNew: true,
          imageUrl: '/images/hero/admissions.webp',
          href: '/announcements/admissions-2026-27',
          attachments: [
            { id: 'prospectus', name: 'Prospectus 2026-27', url: '/files/announcements/prospectus-2026-27.pdf', type: 'pdf', sizeBytes: 2411724 },
          ],
        },
        {
          id: 'cultural-fest-dates',
          title: 'Annual Cultural Fest dates announced',
          tag: 'Cultural',
          description: 'The three-day Annual Cultural Fest begins on 15 January 2027, with music, dance, drama and art competitions. Department-wise registrations close on 20 December.',
          date: '2026-11-10',
          isNew: true,
          imageUrl: '/images/events/cultural-fest.jpg',
          href: '/announcements/cultural-fest-dates',
          attachments: [
            { id: 'fest-schedule', name: 'Fest schedule', url: '/files/announcements/cultural-fest-schedule.pdf', type: 'pdf', sizeBytes: 512000 },
          ],
        },
        {
          id: 'merit-scholarships',
          title: 'Merit scholarship applications are now open',
          tag: 'Scholarship',
          description: 'Students who scored 85% or above in the last semester can apply for the merit scholarship. Read the guidelines for the documents to submit.',
          date: '2026-11-06',
          href: '/announcements/merit-scholarships',
          attachments: [
            { id: 'scholarship-guidelines', name: 'Guidelines', url: '/files/announcements/scholarship-guidelines.pdf', type: 'pdf', sizeBytes: 389120 },
          ],
        },
        {
          id: 'library-timings',
          title: 'Library timings extended during the examination period',
          tag: 'Library',
          description: 'The library will stay open from 8:00 am to 8:00 pm on all working days until the semester end examinations are over.',
          imageUrl: '/images/library/reading.jpg',
          date: '2026-11-03',
        },
        {
          id: 'computer-lab',
          title: 'New computer lab inaugurated in the Science Block',
          tag: 'Campus',
          description: 'A 60-system computer lab with high-speed internet has been opened on the first floor of the Science Block for all departments.',
          date: '2026-10-28',
          href: '/news/new-computer-lab',
          attachments: [
            { id: 'lab-photo', name: 'Inauguration photo', url: '/files/announcements/computer-lab.jpg', type: 'image', sizeBytes: 1258291 },
          ],
        },
        {
          id: 'sports-day-registration',
          title: 'Annual Sports Day: student registrations open',
          tag: 'Sports',
          description: 'Register with your class representative for track, field and team events by 5 November. The full event list is attached.',
          date: '2026-10-20',
          attachments: [
            { id: 'sports-events', name: 'Event list', url: '/files/announcements/sports-day-events.pdf', type: 'pdf', sizeBytes: 204800 },
          ],
        },
      ],
    },
    noticeboard: {
      title: 'Noticeboard',
      action: { label: 'Full noticeboard', href: '/noticeboard' },
      categories: [
        {
          id: 'student',
          label: 'Student',
          items: [
            {
              id: 'student-exam-timetable',
              title: 'Semester end examination timetable',
              tag: 'Exam',
              description: 'The semester end examinations begin on 1 December. Check the timetable for your programme and report to the hall 30 minutes early.',
              date: '2026-11-11',
              isNew: true,
              imageUrl: '/images/examination/exam-hall.jpg',
              attachments: [
                { id: 'timetable', name: 'Timetable', url: '/files/notices/exam-timetable.pdf', type: 'pdf', sizeBytes: 327680 },
              ],
            },
            {
              id: 'student-fee-date',
              title: 'Last date for fee payment extended to 30 November',
              tag: 'Fees',
              description: 'The last date to pay the semester fee without a late fine is now 30 November. Fees can be paid online or at the college office.',
              date: '2026-11-09',
              isNew: true,
              attachments: [
                { id: 'fee-structure', name: 'Fee structure', url: '/files/notices/fee-structure.pdf', type: 'pdf', sizeBytes: 245760 },
              ],
            },
            {
              id: 'student-internal-marks',
              title: 'Internal assessment marks published',
              tag: 'Results',
              description: 'Internal assessment marks for all programmes are published. Report any mistakes to your class teacher within three working days.',
              date: '2026-11-05',
              attachments: [
                { id: 'internal-marks', name: 'Marks list', url: '/files/notices/internal-marks.xlsx', type: 'sheet', sizeBytes: 118784 },
              ],
            },
            {
              id: 'student-hall-ticket',
              title: 'How to download your hall ticket',
              tag: 'Exam',
              description: 'Log in to the student portal, open Examinations and choose Hall Ticket. Print it and bring it to every examination.',
              date: '2026-11-02',
            },
            {
              id: 'student-industrial-visit',
              title: 'Industrial visit: parent consent form to be submitted',
              tag: 'Industrial Visit',
              description: 'Final-year students going on the industrial visit must submit the signed parent consent form to their department by 25 November.',
              imageUrl: '/images/student-corner/college-bus.jpg',
              date: '2026-10-27',
              attachments: [
                { id: 'consent-form', name: 'Consent form', url: '/files/notices/industrial-visit-consent.docx', type: 'doc', sizeBytes: 66560 },
              ],
            },
            {
              id: 'student-scholarship-list',
              title: 'Scholarship disbursement list for the previous semester',
              tag: 'Scholarship',
              description: 'The list of students who received the scholarship for the previous semester is published. Contact the office for any queries.',
              date: '2026-10-22',
              attachments: [
                { id: 'disbursement-list', name: 'Disbursement list', url: '/files/notices/scholarship-disbursement.xlsx', type: 'sheet', sizeBytes: 140288 },
              ],
            },
          ],
        },
        {
          id: 'staff',
          label: 'Staff',
          items: [
            {
              id: 'staff-curriculum-meeting',
              title: 'Faculty meeting on curriculum revision',
              tag: 'Meeting',
              description: 'All heads of department and faculty members are requested to attend the curriculum revision meeting in the seminar hall. The agenda is attached.',
              date: '2026-11-10',
              isNew: true,
              attachments: [
                { id: 'meeting-agenda', name: 'Agenda', url: '/files/notices/faculty-meeting-agenda.pdf', type: 'pdf', sizeBytes: 98304 },
              ],
            },
            {
              id: 'staff-question-papers',
              title: 'Deadline for question paper submission',
              tag: 'Exam',
              description: 'Question papers for the semester end examinations must be submitted to the examination cell in the attached template.',
              date: '2026-11-07',
              attachments: [
                { id: 'paper-template', name: 'Paper template', url: '/files/notices/question-paper-template.docx', type: 'doc', sizeBytes: 81920 },
              ],
            },
            {
              id: 'staff-invigilation',
              title: 'Invigilation duty roster for semester end exams',
              tag: 'Exam',
              description: 'The invigilation duty roster for the semester end examinations is published. Please report to the examination cell 30 minutes before each session.',
              date: '2026-11-04',
              attachments: [
                { id: 'duty-roster', name: 'Duty roster', url: '/files/notices/invigilation-roster.xlsx', type: 'sheet', sizeBytes: 109568 },
              ],
            },
            {
              id: 'staff-leave-format',
              title: 'New format for staff leave applications',
              tag: 'Circular',
              description: 'From 1 December, all leave applications must be submitted in the new format. The form is attached.',
              date: '2026-10-30',
              attachments: [
                { id: 'leave-form', name: 'Leave form', url: '/files/notices/leave-application.docx', type: 'doc', sizeBytes: 53248 },
              ],
            },
            {
              id: 'staff-workshop',
              title: 'Professional development workshop for faculty',
              tag: 'Workshop',
              description: 'A two-day workshop on outcome-based education and digital teaching tools for faculty members. See the brochure for the schedule.',
              imageUrl: '/images/events/career-workshop.jpg',
              date: '2026-10-24',
              attachments: [
                { id: 'workshop-brochure', name: 'Brochure', url: '/files/notices/faculty-workshop.pdf', type: 'pdf', sizeBytes: 778240 },
              ],
            },
          ],
        },
        {
          id: 'general',
          label: 'General',
          items: [
            {
              id: 'general-water-supply',
              title: 'Water supply interrupted on Saturday for maintenance work',
              tag: 'Maintenance',
              date: '2026-11-12',
              isNew: true,
            },
            {
              id: 'general-parking',
              title: 'Updated visitor and parking guidelines',
              tag: 'Campus',
              date: '2026-11-08',
              attachments: [
                { id: 'parking-guidelines', name: 'Guidelines', url: '/files/notices/parking-guidelines.pdf', type: 'pdf', sizeBytes: 174080 },
              ],
            },
            {
              id: 'general-lost-found',
              title: 'Lost and found: collected items are at the front office',
              tag: 'Campus',
              date: '2026-11-03',
              attachments: [
                { id: 'lost-items', name: 'Items photo', url: '/files/notices/lost-and-found.jpg', type: 'image', sizeBytes: 912384 },
              ],
            },
            {
              id: 'general-anti-ragging',
              title: 'Anti-ragging committee: contact details',
              tag: 'Committee',
              date: '2026-10-29',
              attachments: [
                { id: 'committee-contacts', name: 'Committee members', url: '/files/notices/anti-ragging-committee.pdf', type: 'pdf', sizeBytes: 122880 },
              ],
            },
            {
              id: 'general-library-renewal',
              title: 'Library membership renewal for the new academic year',
              tag: 'Library',
              date: '2026-10-18',
            },
          ],
        },
      ],
    },
  },

  about: {
    title: 'Build your career life.',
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
      title: 'Our college at a glance',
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
      title: 'The people who built our college',
      description: 'A few families gave their land, savings and time in 1982 so that every child of the region could study.',
      action: { label: 'Read their story', href: '/about/founders' },
    },
    items: founders,
  },

  // The facilities shown near the foot of the home page. sports.jpg is a free Unsplash photo by Bandan Mohammed.
  categoriesIntro: {
    title: 'Explore our facilities',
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
      title: 'Campus highlights',
      highlight: 'highlights',
      description: 'A word from our Principal, the college in the news, and what our students and staff have achieved.',
    },
    ctaLabel: 'Read more',
    items: [
      {
        id: 'principals-desk',
        label: "Principal's Desk",
        title: 'Education that builds confident, responsible citizens',
        description: 'For over four decades we have helped young people from every background discover their abilities. Read the message from our Principal, Dr. S. Mohamed Rafi.',
        imageUrl: '/images/highlights/principals-desk.jpg',
        href: '/about/leadership',
        ctaLabel: 'Read the message',
      },
      {
        id: 'media-coverage',
        label: 'Media Coverage',
        title: 'Our college in the news',
        description: 'Press reports on our events, student achievements, community outreach and the guests who visited the campus.',
        imageUrl: '/images/highlights/media-coverage.jpg',
        href: '/media-coverage',
        ctaLabel: 'View coverage',
      },
      {
        id: 'achievements',
        label: 'Achievements',
        title: 'University ranks, awards and placements',
        description: 'University rank holders, prizes in sports and cultural meets, research awards, and students placed with leading companies.',
        imageUrl: '/images/highlights/achievements.jpg',
        href: '/achievements',
        ctaLabel: 'See achievements',
      },
    ],
  },

  news: {
    intro: {
      title: 'News & updates',
      action: { label: 'Browse all posts', href: '/news' },
    },
    ctaLabel: 'Read more',
    items: [
      {
        id: 'post-1',
        title: 'Admissions for the new academic year are now open',
        excerpt: 'Applications are being accepted across all undergraduate programs.',
        imageUrl: '/images/news/post-1.jpg',
        href: '/news/admissions-open',
      },
      {
        id: 'post-2',
        title: 'Students shine at the inter-college science exhibition',
        excerpt: 'Our teams took home several awards for innovative projects.',
        imageUrl: '/images/news/post-2.jpg',
        href: '/news/science-exhibition',
      },
      {
        id: 'post-3',
        title: 'New computer lab inaugurated on campus',
        excerpt: 'The lab adds modern workstations for practical sessions.',
        imageUrl: '/images/news/post-3.jpg',
        href: '/news/new-computer-lab',
      },
    ],
  },

  events: {
    intro: {
      title: 'Our events',
      action: { label: 'All events', href: '/events' },
    },
    items: [
      {
        id: 'cultural-fest',
        title: 'Annual Cultural Fest',
        href: '/events/cultural-fest',
        imageUrl: '/images/events/cultural-fest.jpg',
        date: '2027-01-15',
        time: '9:00 am - 5:00 pm',
        location: 'Main Auditorium',
        description: 'Three days of music, dance, drama and art, with inter-college competitions and a grand finale on the last evening.',
        tags: ['Cultural', 'Competitions', 'Open to all'],
        category: 'Cultural',
      },
      {
        id: 'career-workshop',
        title: 'Career Guidance Workshop',
        href: '/events/career-workshop',
        imageUrl: '/images/events/career-workshop.jpg',
        date: '2026-12-05',
        time: '10:00 am - 1:00 pm',
        location: 'Seminar Hall',
        description: 'Industry experts on careers after graduation, resume writing and interview skills, followed by a question-and-answer session.',
        tags: ['Career', 'Workshop', 'Final year'],
        category: 'Workshop',
      },
      {
        id: 'science-expo',
        title: 'Science Exhibition 2027',
        href: '/events/science-expo',
        imageUrl: '/images/events/science-expo.jpg',
        date: '2027-02-10',
        location: 'Science Block',
        description: 'Student projects and working models from physics, chemistry, biology and computer science, judged by guest scientists.',
        tags: ['Science', 'Exhibition', 'Prizes'],
        category: 'Exhibition',
        department: 'Computer Science',
      },
      {
        id: 'alumni-meet',
        title: 'Alumni Meet',
        href: '/events/alumni-meet',
        imageUrl: '/images/events/alumni-meet.jpg',
        date: '2027-01-26',
        time: '4:00 pm - 8:00 pm',
        location: 'College Grounds',
        description: 'Former students return to campus to reconnect with friends and teachers, share their journeys and mentor current students.',
        tags: ['Alumni', 'Networking', 'Dinner'],
        category: 'Alumni',
      },
      {
        id: 'placement-drive',
        title: 'Campus Placement Drive',
        href: '/placement/drives',
        imageUrl: '/images/placement/interview.jpg',
        date: '2026-12-12',
        time: '9:30 am onwards',
        location: 'Placement Cell',
        description: 'Leading IT, banking and manufacturing companies interview final-year students for full-time roles and internships.',
        tags: ['Placement', 'Final year', 'Careers'],
        category: 'Placement',
      },
      {
        id: 'research-seminar',
        title: 'National Research Seminar',
        href: '/research',
        imageUrl: '/images/research/chemistry-lab.jpg',
        date: '2027-02-24',
        time: '10:00 am - 4:00 pm',
        location: 'Conference Hall',
        description: 'Researchers from across the country present papers on sustainable science, with sessions for Ph.D. scholars and students.',
        tags: ['Research', 'Seminar', 'Certificates'],
        category: 'Seminar',
        department: 'Physics',
      },
      // Past events, to try the Events page filters with (academic year, date).
      {
        id: 'sports-day-2026',
        title: 'Annual Sports Day',
        href: '/events/sports-day-2026',
        imageUrl: '/images/facilities/sports.jpg',
        date: '2026-11-20',
        time: '8:00 am - 4:00 pm',
        location: 'College Grounds',
        description: 'Track, field and team events between the departments, with the overall championship trophy presented at the close.',
        tags: ['Sports', 'Inter-department'],
        category: 'Sports',
      },
      {
        id: 'coding-contest-2026',
        title: 'Inter-college Coding Contest',
        href: '/events/coding-contest-2026',
        imageUrl: '/images/categories/computing.jpg',
        date: '2026-10-08',
        time: '10:00 am - 3:00 pm',
        location: 'Programming Lab',
        description: 'Teams from twelve colleges solved programming problems against the clock, with prizes for the top three teams.',
        tags: ['Coding', 'Prizes'],
        category: 'Competition',
        department: 'Computer Science',
      },
      {
        id: 'tally-workshop-2026',
        title: 'Tally Prime Hands-on Workshop',
        href: '/events/tally-workshop-2026',
        imageUrl: '/images/categories/commerce.jpg',
        date: '2026-09-14',
        time: '10:00 am - 1:00 pm',
        location: 'Computer & Tally Lab',
        description: 'A practical session on GST billing, inventory and payroll in Tally Prime for second and final-year commerce students.',
        tags: ['Accounting', 'Certificates'],
        category: 'Workshop',
        department: 'Commerce',
      },
      {
        id: 'freshers-day-2026',
        title: "Freshers' Day",
        href: '/events/freshers-day-2026',
        imageUrl: '/images/placement/celebration.jpg',
        date: '2026-07-20',
        time: '10:00 am - 1:00 pm',
        location: 'Main Auditorium',
        description: 'A warm welcome for the new first-year students, with performances by the seniors and an introduction to college life.',
        tags: ['Welcome', 'First year'],
        category: 'Cultural',
      },
      {
        id: 'graduation-day-2026',
        title: 'Graduation Day 2026',
        href: '/events/graduation-day-2026',
        imageUrl: '/images/placement/placed-students.jpg',
        date: '2026-03-28',
        time: '10:00 am - 1:00 pm',
        location: 'Main Auditorium',
        description: 'Degrees were presented to the graduating students of all programmes, with an address by the chief guest.',
        tags: ['Ceremony', 'Final year'],
        category: 'Ceremony',
      },
      {
        id: 'maths-symposium-2026',
        title: 'Mathematics Symposium',
        href: '/events/maths-symposium-2026',
        imageUrl: '/images/categories/science.jpg',
        date: '2026-02-18',
        time: '10:00 am - 4:00 pm',
        location: 'Seminar Hall',
        description: 'Talks on applied mathematics and data science by visiting professors, with a paper presentation contest for students.',
        tags: ['Talks', 'Paper presentation'],
        category: 'Seminar',
        department: 'Mathematics',
      },
      {
        id: 'literary-fest-2025',
        title: 'English Literary Fest',
        href: '/events/literary-fest-2025',
        imageUrl: '/images/categories/languages.jpg',
        date: '2025-12-10',
        time: '9:30 am - 3:30 pm',
        location: 'Conference Hall',
        description: 'Poetry readings, debate, creative writing and a quiz for students of English from colleges across the district.',
        tags: ['Literature', 'Competitions'],
        category: 'Cultural',
        department: 'English',
      },
      {
        id: 'management-meet-2025',
        title: 'Management Meet 2025',
        href: '/events/management-meet-2025',
        imageUrl: '/images/categories/management.jpg',
        date: '2025-09-25',
        time: '9:30 am - 4:00 pm',
        location: 'Seminar Hall',
        description: 'Business quiz, best manager and marketing games for BBA and MBA students, judged by visiting industry leaders.',
        tags: ['Business', 'Prizes'],
        category: 'Competition',
        department: 'Business Administration',
      },
    ],
  },

  testimonials: [
    {
      id: 't1',
      name: 'Alumni Name',
      role: 'Alumnus',
      details: 'B.Sc Computer Science, Class of 2025',
      quote: 'The faculty pushed me to think independently, and the labs gave me real project experience before I graduated.',
      avatarUrl: '/images/testimonials/t1.jpg',
      rating: 5,
    },
    {
      id: 't2',
      name: 'Alumni Name',
      role: 'Alumna',
      details: 'B.Com, Class of 2024',
      quote: 'Supportive teachers and a friendly campus made the three years fly by. I felt prepared for my first job.',
      avatarUrl: '/images/testimonials/t2.jpg',
      rating: 5,
    },
    {
      id: 't3',
      name: 'Alumni Name',
      role: 'Alumnus',
      details: 'BBA, Class of 2025',
      quote: 'Group projects and guest sessions taught me skills no textbook could. Highly recommended.',
      avatarUrl: '/images/testimonials/t3.jpg',
      rating: 4,
    },
    {
      id: 't4',
      name: 'Alumni Name',
      role: 'Alumnus',
      details: 'B.Com, Class of 2018',
      quote: 'The guidance and mock interviews from my teachers helped me clear my bank exams and start my career in banking.',
      avatarUrl: '/images/testimonials/t4.jpg',
      rating: 5,
    },
    {
      id: 't5',
      name: 'Alumni Name',
      role: 'Alumna',
      details: 'Class of 2022',
      quote: 'The alumni network and placement support opened doors I did not know existed.',
      avatarUrl: '/images/testimonials/t5.jpg',
      rating: 5,
    },
    {
      id: 't6',
      name: 'Alumni Name',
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
      title: 'Our recruiters',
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

  gallery: [
    { id: 'g1', imageUrl: '/images/gallery/g1.jpg', alt: 'Campus building and lawn' },
    { id: 'g2', imageUrl: '/images/gallery/g2.jpg', alt: 'Classroom session' },
    { id: 'g3', imageUrl: '/images/gallery/g3.jpg', alt: 'Library' },
    { id: 'g4', imageUrl: '/images/gallery/g4.jpg', alt: 'Computer lab' },
    { id: 'g5', imageUrl: '/images/gallery/g5.jpg', alt: 'Playing cricket' },
    { id: 'g6', imageUrl: '/images/gallery/g6.jpg', alt: 'Cultural event' },
  ],

  partners: {
    title: 'Trusted by our affiliations and partners',
    items: [
      { id: 'p1', name: 'Affiliated University' },
      { id: 'p2', name: 'Industry Partner' },
      { id: 'p3', name: 'Research Partner' },
      { id: 'p4', name: 'Training Partner' },
      { id: 'p5', name: 'Alumni Network' },
    ],
  },
}
