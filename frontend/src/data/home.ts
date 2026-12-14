import type { HomeContent } from '@/types/home'
import { founders } from './about/founders'

// Placeholder copy and images - the backend will supply the real homepage content.
// Photos are free Unsplash stock images (Unsplash License) in public/images/; recruiter logos are
// brand SVGs from Simple Icons in public/images/recruiters/.
export const home: HomeContent = {
  hero: {
    // AI-generated (Gemini) photos of the college, cropped to 1920 x 900 WebP in public/images/hero/, each with smaller
    // copies (-768, -1024, -1280) for smaller screens. The original PNGs are in the same folder and are not used by the
    // site. Replace with real photos of the college when available.
    // The first slide's photo is also preloaded by index.html: change it there too.
    slides: [
      {
        id: 'campus',
        imageUrl: '/images/hero/gemini-1.webp',
        srcSet: '/images/hero/gemini-1-768.webp 768w, /images/hero/gemini-1-1024.webp 1024w, /images/hero/gemini-1-1280.webp 1280w, /images/hero/gemini-1.webp 1920w',
        alt: 'Students walking in front of the MASQ College of Arts and Science building',
        // Sample text on the photo. Both lines are optional: the other slides have none and show the plain photo.
        title: 'Welcome to MASQ College of Arts and Science',
        text: 'Admissions are open for 2026-27. Explore our undergraduate and postgraduate programmes.',
      },
      {
        id: 'sports',
        imageUrl: '/images/hero/gemini-2.webp',
        srcSet: '/images/hero/gemini-2-768.webp 768w, /images/hero/gemini-2-1024.webp 1024w, /images/hero/gemini-2-1280.webp 1280w, /images/hero/gemini-2.webp 1920w',
        alt: 'A volleyball match in the college indoor stadium',
      },
      {
        id: 'graduation',
        imageUrl: '/images/hero/gemini-3.webp',
        srcSet: '/images/hero/gemini-3-768.webp 768w, /images/hero/gemini-3-1024.webp 1024w, /images/hero/gemini-3-1280.webp 1280w, /images/hero/gemini-3.webp 1920w',
        alt: 'Graduates tossing their caps on Graduation Day',
      },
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
    announcements: {
      title: 'Announcements',
      action: { label: 'All announcements', href: '/announcements' },
      // The buttons under the title. An announcement shows under the ones its `groups` name; one that names none is for
      // everyone and shows under every button except Downloads (namedOnly), which lists only what is filed under it.
      groups: [
        { id: 'student', label: 'Student' },
        { id: 'staff', label: 'Staff' },
        { id: 'downloads', label: 'Downloads', namedOnly: true },
      ],
      items: [
        {
          id: 'admissions-2026-27',
          title: 'Admissions Open for 2026-27 Undergraduate Programs',
          tag: 'Admissions',
          groups: ['student', 'downloads'],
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
          title: 'Annual Cultural Fest Dates Announced',
          tag: 'Cultural',
          groups: ['student', 'downloads'],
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
          title: 'Merit Scholarship Applications are Now Open',
          tag: 'Scholarship',
          groups: ['student', 'downloads'],
          description: 'Students who scored 85% or above in the last semester can apply for the merit scholarship. Read the guidelines for the documents to submit.',
          date: '2026-11-06',
          href: '/announcements/merit-scholarships',
          attachments: [
            { id: 'scholarship-guidelines', name: 'Guidelines', url: '/files/announcements/scholarship-guidelines.pdf', type: 'pdf', sizeBytes: 389120 },
          ],
        },
        {
          id: 'staff-fdp-obe',
          title: 'Faculty Development Programme on Outcome-Based Education',
          tag: 'FDP',
          groups: ['staff', 'downloads'],
          description: 'A five-day faculty development programme on outcome-based education and course outcome mapping runs from 1 to 5 December in the Seminar Hall. Register with the IQAC by 25 November.',
          date: '2026-11-04',
          isNew: true,
          attachments: [
            { id: 'fdp-brochure', name: 'Brochure', url: '/files/announcements/fdp-obe-brochure.pdf', type: 'pdf', sizeBytes: 421888 },
          ],
        },
        {
          id: 'library-timings',
          title: 'Library Timings Extended During the Examination Period',
          tag: 'Library',
          description: 'The library will stay open from 8:00 am to 8:00 pm on all working days until the semester end examinations are over.',
          imageUrl: '/images/library/reading.jpg',
          date: '2026-11-03',
        },
        {
          id: 'computer-lab',
          title: 'New Computer Lab Inaugurated in the Science Block',
          tag: 'Campus',
          department: 'Computer Science',
          description: 'A 60-system computer lab with high-speed internet has been opened on the first floor of the Science Block for all departments.',
          date: '2026-10-28',
          href: '/news/new-computer-lab',
          attachments: [
            { id: 'lab-photo', name: 'Inauguration photo', url: '/files/announcements/computer-lab.jpg', type: 'image', sizeBytes: 1258291 },
          ],
        },
        {
          id: 'naac-criterion-files',
          title: 'NAAC Preparation: Departments to Update Their Criterion Files',
          tag: 'IQAC',
          groups: ['staff'],
          description: 'Heads of department and faculty members are requested to update the criterion-wise files and evidence folders with the IQAC coordinator before 15 December.',
          date: '2026-10-24',
        },
        {
          id: 'sports-day-registration',
          title: 'Annual Sports Day: Student Registrations Open',
          tag: 'Sports',
          groups: ['student', 'downloads'],
          description: 'Register with your class representative for track, field and team events by 5 November. The full event list is attached.',
          date: '2026-10-20',
          attachments: [
            { id: 'sports-events', name: 'Event list', url: '/files/announcements/sports-day-events.pdf', type: 'pdf', sizeBytes: 204800 },
          ],
        },
        {
          id: 'commerce-guest-lecture',
          title: 'Guest Lecture on GST and E-Invoicing for Final-Year B.Com Students',
          tag: 'Lecture',
          groups: ['student'],
          department: 'Commerce',
          description: 'A practising chartered accountant will speak on GST returns and e-invoicing in the Seminar Hall. Attendance is compulsory for final-year B.Com students.',
          date: '2026-10-14',
          imageUrl: '/images/events/career-workshop.jpg',
        },
        {
          id: 'tamil-literary-competition',
          title: 'Inter-College Tamil Literary Competitions: Entries Invited',
          tag: 'Competition',
          groups: ['student', 'downloads'],
          department: 'Tamil',
          description: 'Entries are invited for poetry, short story and elocution in Tamil. Submit your entries to the Department of Tamil by 25 October.',
          date: '2026-10-05',
          attachments: [
            { id: 'tamil-rules', name: 'Rules and topics', url: '/files/announcements/tamil-literary-rules.pdf', type: 'pdf', sizeBytes: 156672 },
          ],
        },
        {
          id: 'placement-registration',
          title: 'Placement Cell Registration for the 2027 Batch',
          tag: 'Placement',
          groups: ['student', 'downloads'],
          description: 'Final-year students who wish to take part in campus drives must register with the placement cell and upload their resume by 30 September.',
          date: '2026-09-18',
          imageUrl: '/images/placement/interview.jpg',
          attachments: [
            { id: 'placement-form', name: 'Registration form', url: '/files/announcements/placement-registration.docx', type: 'doc', sizeBytes: 61440 },
          ],
        },
        {
          id: 'physics-lab-safety',
          title: 'Laboratory Safety Orientation for First-Year Physics Students',
          tag: 'Academic',
          groups: ['student'],
          department: 'Physics',
          description: 'All first-year B.Sc Physics students must attend the safety orientation in the Physics Laboratory before their first practical class.',
          date: '2026-07-08',
          imageUrl: '/images/research/chemistry-lab.jpg',
        },
        {
          id: 'orientation-2026',
          title: 'Orientation Programme for First-Year Students on 1 July',
          tag: 'Academic',
          groups: ['student', 'downloads'],
          description: 'The orientation programme for the 2026-27 first-year batch begins at 9:30 am in the Main Auditorium. Parents are welcome to attend.',
          date: '2026-06-24',
          imageUrl: '/images/hero/campus.webp',
          attachments: [
            { id: 'orientation-schedule', name: 'Schedule', url: '/files/announcements/orientation-2026.pdf', type: 'pdf', sizeBytes: 143360 },
          ],
        },
        {
          id: 'english-results-2026',
          title: 'Department of English: Semester Results and Toppers',
          tag: 'Results',
          groups: ['student', 'downloads'],
          department: 'English',
          description: 'The Department of English congratulates the students who topped the April 2026 semester examinations. The full list is attached.',
          date: '2026-05-20',
          attachments: [
            { id: 'english-toppers', name: 'Toppers list', url: '/files/announcements/english-toppers-2026.pdf', type: 'pdf', sizeBytes: 98304 },
          ],
        },
        {
          id: 'summer-vacation-2026',
          title: 'Summer Vacation from 2 May; College Reopens on 15 June',
          tag: 'Holiday',
          description: 'The college will remain closed for summer vacation from 2 May 2026. Classes for all years resume on 15 June 2026.',
          date: '2026-04-25',
        },
        {
          id: 'computer-science-hackathon',
          title: '24-Hour Hackathon for Computer Science Students',
          tag: 'Competition',
          groups: ['student'],
          department: 'Computer Science',
          description: 'Teams of three can build a solution to a campus problem in 24 hours. Prizes for the top three teams, and certificates for every participant.',
          date: '2026-02-12',
          imageUrl: '/images/student-corner/communication-lab.jpg',
        },
        {
          id: 'convocation-2025',
          title: 'Convocation 2025: Graduates to Collect Their Degree Certificates',
          tag: 'Convocation',
          groups: ['student'],
          description: 'Graduates of the 2025 batch can collect their degree certificates from the examination office on working days, with their hall ticket and an ID proof.',
          date: '2025-12-15',
        },
        {
          id: 'commerce-industrial-visit-2025',
          title: 'Industrial Visit to a Textile Mill for Second-Year B.Com Students',
          tag: 'Visit',
          groups: ['student', 'downloads'],
          department: 'Commerce',
          description: 'Second-year B.Com students will visit a textile mill to learn about production, costing and exports. Submit the signed consent form to your class tutor.',
          date: '2025-09-02',
          attachments: [
            { id: 'visit-consent', name: 'Consent form', url: '/files/announcements/industrial-visit-consent.docx', type: 'doc', sizeBytes: 66560 },
          ],
        },
      ],
    },
    noticeboard: {
      title: 'Noticeboard',
      action: { label: 'Full noticeboard', href: '/noticeboard' },
      // Any order: the noticeboard lists them newest first.
      items: [
        {
          id: 'student-exam-timetable',
          title: 'Semester End Examination Timetable',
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
          title: 'Last Date for Fee Payment Extended to 30 November',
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
          title: 'Internal Assessment Marks Published',
          tag: 'Results',
          description: 'Internal assessment marks for all programmes are published. Report any mistakes to your class teacher within three working days.',
          date: '2026-11-05',
          attachments: [
            { id: 'internal-marks', name: 'Marks list', url: '/files/notices/internal-marks.xlsx', type: 'sheet', sizeBytes: 118784 },
          ],
        },
        {
          id: 'student-hall-ticket',
          title: 'How to Download Your Hall Ticket',
          tag: 'Exam',
          description: 'Log in to the student portal, open Examinations and choose Hall Ticket. Print it and bring it to every examination.',
          date: '2026-11-02',
        },
        {
          id: 'student-industrial-visit',
          title: 'Industrial Visit: Parent Consent Form to Be Submitted',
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
          title: 'Scholarship Disbursement List for the Previous Semester',
          tag: 'Scholarship',
          description: 'The list of students who received the scholarship for the previous semester is published. Contact the office for any queries.',
          date: '2026-10-22',
          attachments: [
            { id: 'disbursement-list', name: 'Disbursement list', url: '/files/notices/scholarship-disbursement.xlsx', type: 'sheet', sizeBytes: 140288 },
          ],
        },
        {
          id: 'staff-curriculum-meeting',
          title: 'Faculty Meeting on Curriculum Revision',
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
          title: 'Deadline for Question Paper Submission',
          tag: 'Exam',
          description: 'Question papers for the semester end examinations must be submitted to the examination cell in the attached template.',
          date: '2026-11-07',
          attachments: [
            { id: 'paper-template', name: 'Paper template', url: '/files/notices/question-paper-template.docx', type: 'doc', sizeBytes: 81920 },
          ],
        },
        {
          id: 'staff-invigilation',
          title: 'Invigilation Duty Roster for Semester End Exams',
          tag: 'Exam',
          description: 'The invigilation duty roster for the semester end examinations is published. Please report to the examination cell 30 minutes before each session.',
          date: '2026-11-04',
          attachments: [
            { id: 'duty-roster', name: 'Duty roster', url: '/files/notices/invigilation-roster.xlsx', type: 'sheet', sizeBytes: 109568 },
          ],
        },
        {
          id: 'staff-leave-format',
          title: 'New Format for Staff Leave Applications',
          tag: 'Circular',
          description: 'From 1 December, all leave applications must be submitted in the new format. The form is attached.',
          date: '2026-10-30',
          attachments: [
            { id: 'leave-form', name: 'Leave form', url: '/files/notices/leave-application.docx', type: 'doc', sizeBytes: 53248 },
          ],
        },
        {
          id: 'staff-workshop',
          title: 'Professional Development Workshop for Faculty',
          tag: 'Workshop',
          description: 'A two-day workshop on outcome-based education and digital teaching tools for faculty members. See the brochure for the schedule.',
          imageUrl: '/images/events/career-workshop.jpg',
          date: '2026-10-24',
          attachments: [
            { id: 'workshop-brochure', name: 'Brochure', url: '/files/notices/faculty-workshop.pdf', type: 'pdf', sizeBytes: 778240 },
          ],
        },
        {
          id: 'general-water-supply',
          title: 'Water Supply Interrupted on Saturday for Maintenance Work',
          tag: 'Maintenance',
          date: '2026-11-12',
          isNew: true,
        },
        {
          id: 'general-parking',
          title: 'Updated Visitor and Parking Guidelines',
          tag: 'Campus',
          date: '2026-11-08',
          attachments: [
            { id: 'parking-guidelines', name: 'Guidelines', url: '/files/notices/parking-guidelines.pdf', type: 'pdf', sizeBytes: 174080 },
          ],
        },
        {
          id: 'general-lost-found',
          title: 'Lost and Found: Collected Items are at the Front Office',
          tag: 'Campus',
          date: '2026-11-03',
          attachments: [
            { id: 'lost-items', name: 'Items photo', url: '/files/notices/lost-and-found.jpg', type: 'image', sizeBytes: 912384 },
          ],
        },
        {
          id: 'general-anti-ragging',
          title: 'Anti-Ragging Committee: Contact Details',
          tag: 'Committee',
          date: '2026-10-29',
          attachments: [
            { id: 'committee-contacts', name: 'Committee members', url: '/files/notices/anti-ragging-committee.pdf', type: 'pdf', sizeBytes: 122880 },
          ],
        },
        {
          id: 'general-library-renewal',
          title: 'Library Membership Renewal for the New Academic Year',
          tag: 'Library',
          date: '2026-10-18',
        },
      ],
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
        imageUrl: '/images/highlights/principals-desk.jpg',
        href: '/about/leadership',
        ctaLabel: 'Read the message',
      },
      {
        id: 'media-coverage',
        label: 'Media Coverage',
        title: 'Our College in the News',
        // Placeholder wording: replace it with the real reports once the college has them.
        description: 'Newspapers have reported on our Annual Cultural Fest, the Science Exhibition, university ranks won by our students and our community outreach in the district.',
        imageUrl: '/images/highlights/media-coverage.jpg',
        href: '/media-coverage',
        ctaLabel: 'View coverage',
      },
      {
        id: 'achievements',
        label: 'Achievements',
        title: 'Awards, University Ranks and Placements',
        // Placeholder wording: confirm the award and its year with the college before the site goes live.
        description: 'The District Collector presented our college an award for its work under the Swachh Bharat (Clean India) Mission, along with university rank holders, sports and cultural prizes, and students placed with leading companies.',
        imageUrl: '/images/highlights/achievements.jpg',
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
