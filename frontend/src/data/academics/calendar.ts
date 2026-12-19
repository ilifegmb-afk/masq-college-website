import type { AcademicCalendar } from '@/types/calendar'
import { academicCalendar2025 } from './calendar2025'

// Placeholder academic calendar for 2026-27: the backend will supply the real one. Festival holidays follow the usual
// Tamil Nadu list; the dates of the moon-sighted festivals (Muharram, Milad-un-Nabi, Ramzan, Bakrid) are estimates.
// Sundays need no entry: the page shows every Sunday as a holiday. Each entry is a title, its date (or first and last
// date), an optional description, and `holiday: true` when the college is closed.
const academicCalendar2026: AcademicCalendar = {
  year: '2026-2027',
  firstMonth: '2026-06',
  note: 'Dates may change. Any change is announced on the noticeboard.',
  entries: [
    // June 2026
    {
      id: 'college-reopens',
      title: 'College Reopens',
      startDate: '2026-06-01',
      description: 'All teaching and non-teaching staff report for duty. First-year admissions continue in the admission office.',
    },
    {
      id: 'staff-council-jun',
      title: 'Staff Council Meeting',
      startDate: '2026-06-03',
      description: 'At 10:30 am in the Seminar Hall for all teaching staff, to plan the year: timetable, workload and the college committees.',
    },
    {
      id: 'senior-classes-begin',
      title: 'Classes Begin (II & III Year)',
      startDate: '2026-06-08',
      description: 'Regular classes begin for II and III year UG and II year PG students.',
    },
    {
      id: 'hod-meeting-jun',
      title: 'HOD Meeting',
      startDate: '2026-06-12',
      description: "At 11:00 am in the Principal's Conference Hall: teaching plans, laboratory readiness and syllabus coverage for the odd semester.",
    },
    {
      id: 'yoga-day',
      title: 'International Yoga Day',
      startDate: '2026-06-21',
      special: true,
      description: 'Yoga session at 7:00 am on the main ground for NSS and NCC volunteers.',
    },
    { id: 'muharram', title: 'Muharram', startDate: '2026-06-26', holiday: true },

    // July 2026
    {
      id: 'first-year-orientation',
      title: 'First-Year Orientation',
      startDate: '2026-07-01',
      endDate: '2026-07-03',
      description:
        'From 9:30 am in the Main Auditorium for I year UG and PG students: welcome address, an introduction to the departments, library and clubs, and the student code of conduct.',
    },
    {
      id: 'first-year-classes-begin',
      title: 'Classes Begin (I Year)',
      startDate: '2026-07-06',
      description: 'Regular classes begin for I year UG and PG students.',
    },
    {
      id: 'iqac-meeting-jul',
      title: 'IQAC Meeting',
      startDate: '2026-07-15',
      description: 'At 3:00 pm in the IQAC Room: quality targets for the year and the AQAR data collection plan.',
    },
    {
      id: 'associations-inauguration',
      title: 'Department Associations Inauguration',
      startDate: '2026-07-24',
      description: 'At 10:00 am in the Main Auditorium.',
    },

    // August 2026
    {
      id: 'cia-1-odd',
      title: 'CIA Test I',
      startDate: '2026-08-10',
      endDate: '2026-08-14',
      description: 'Continuous internal assessment on the first two units of each course, 10:00 to 11:30 am, for all UG and PG classes.',
    },
    {
      id: 'independence-day',
      title: 'Independence Day',
      startDate: '2026-08-15',
      special: true,
      holiday: true,
      description: 'Flag hoisting at 8:30 am on the main ground. All students and staff attend.',
    },
    {
      id: 'ptm-aug',
      title: 'Parent–Teacher Meeting',
      startDate: '2026-08-22',
      description: 'From 10:00 am to 1:00 pm in the departments, for parents of I year students. CIA I marks and attendance are shared.',
    },
    { id: 'milad-un-nabi', title: 'Milad-un-Nabi', startDate: '2026-08-26', holiday: true },

    // September 2026
    { id: 'krishna-jayanthi', title: 'Krishna Jayanthi', startDate: '2026-09-04', holiday: true },
    {
      id: 'teachers-day',
      title: "Teachers' Day",
      startDate: '2026-09-05',
      special: true,
      description: "Celebrations at 11:00 am in the Main Auditorium, organised by the Students' Union.",
    },
    { id: 'vinayakar-chathurthi', title: 'Vinayakar Chathurthi', startDate: '2026-09-14', holiday: true },
    {
      id: 'cia-2-odd',
      title: 'CIA Test II',
      startDate: '2026-09-21',
      endDate: '2026-09-25',
      description: 'Continuous internal assessment, 10:00 to 11:30 am, for all UG and PG classes.',
    },
    {
      id: 'hod-meeting-sep',
      title: 'HOD Meeting',
      startDate: '2026-09-29',
      description: "At 11:00 am in the Principal's Conference Hall: review of CIA results and syllabus completion.",
    },

    // October 2026
    { id: 'gandhi-jayanti', title: 'Gandhi Jayanti', startDate: '2026-10-02', holiday: true },
    {
      id: 'sports-meet',
      title: 'Annual Sports Meet',
      startDate: '2026-10-07',
      endDate: '2026-10-08',
      special: true,
      description: 'From 8:30 am on the main ground.',
    },
    {
      id: 'model-exams-odd',
      title: 'Model Examinations',
      startDate: '2026-10-12',
      endDate: '2026-10-16',
      description: 'For final-year UG and PG students, 10:00 am to 1:00 pm.',
    },
    { id: 'ayudha-pooja', title: 'Ayudha Pooja & Vijayadasami', startDate: '2026-10-19', endDate: '2026-10-20', holiday: true },
    {
      id: 'exam-committee-oct',
      title: 'Examination Committee Meeting',
      startDate: '2026-10-23',
      description:
        'At 3:00 pm in the office of the Controller of Examinations: hall arrangements, invigilation duties and question papers for the semester examinations.',
    },
    { id: 'last-day-odd', title: 'Last Working Day (Odd Semester)', startDate: '2026-10-30' },

    // November 2026
    {
      id: 'practicals-odd',
      title: 'Practical Examinations',
      startDate: '2026-11-02',
      endDate: '2026-11-14',
      description: 'In the department laboratories.',
    },
    { id: 'deepavali', title: 'Deepavali', startDate: '2026-11-08', holiday: true },
    {
      id: 'semester-exams-odd',
      title: 'Semester Examinations',
      startDate: '2026-11-23',
      endDate: '2026-12-12',
      description: 'End-semester examinations for all UG and PG programmes, 10:00 am to 1:00 pm. Bring your hall ticket and college ID card.',
    },

    // December 2026
    {
      id: 'central-valuation-dec',
      title: 'Central Valuation',
      startDate: '2026-12-14',
      endDate: '2026-12-19',
      description: 'Valuation of answer scripts at the Valuation Centre, Block A, by faculty on valuation duty.',
    },
    {
      id: 'hod-meeting-dec',
      title: 'HOD Meeting',
      startDate: '2026-12-15',
      description: "At 10:30 am in the Principal's Conference Hall: result analysis of the odd semester and the timetable for the even semester.",
    },
    {
      id: 'fdp-dec',
      title: 'Faculty Development Programme',
      startDate: '2026-12-21',
      endDate: '2026-12-23',
      description: 'A three-day programme on outcome-based education and course design for all teaching staff, 9:30 am to 4:30 pm in the Seminar Hall.',
    },
    {
      id: 'christmas-vacation',
      title: 'Christmas Vacation',
      startDate: '2026-12-24',
      endDate: '2027-01-01',
      holiday: true,
      description: "Includes Christmas Day and New Year's Day.",
    },

    // January 2027
    { id: 'even-semester-begins', title: 'Even Semester Begins', startDate: '2027-01-04', description: 'Classes begin for the even semester.' },
    {
      id: 'staff-council-jan',
      title: 'Staff Council Meeting',
      startDate: '2027-01-06',
      description: 'At 3:00 pm in the Seminar Hall for all teaching staff.',
    },
    {
      id: 'results-odd',
      title: 'Odd-Semester Results',
      startDate: '2027-01-08',
      description: 'Results are published on the website under Examination › Results.',
    },
    {
      id: 'pongal',
      title: 'Pongal Holidays',
      startDate: '2027-01-14',
      endDate: '2027-01-16',
      holiday: true,
      description: 'Thai Pongal, Thiruvalluvar Day and Uzhavar Thirunal.',
    },
    {
      id: 'cia-1-even',
      title: 'CIA Test I',
      startDate: '2027-01-25',
      endDate: '2027-01-30',
      description: 'Continuous internal assessment, 10:00 to 11:30 am, for all UG and PG classes. No test on Republic Day.',
    },
    {
      id: 'republic-day',
      title: 'Republic Day',
      startDate: '2027-01-26',
      special: true,
      holiday: true,
      description: 'Flag hoisting at 8:30 am on the main ground.',
    },

    // February 2027
    {
      id: 'cultural-fest',
      title: 'Annual Cultural Fest',
      startDate: '2027-02-03',
      endDate: '2027-02-05',
      special: true,
      description: 'Music, dance, drama and art competitions between the departments, in the Main Auditorium.',
    },
    {
      id: 'ptm-feb',
      title: 'Parent–Teacher Meeting',
      startDate: '2027-02-13',
      description: 'From 10:00 am to 1:00 pm in the departments, for parents of all students.',
    },
    {
      id: 'national-seminar',
      title: 'National Seminar',
      startDate: '2027-02-19',
      description: 'Emerging Trends in Computing and Data Science, organised by the Department of Computer Science, at 10:00 am in the Seminar Hall.',
    },
    { id: 'iqac-meeting-feb', title: 'IQAC Meeting', startDate: '2027-02-24', description: 'At 3:00 pm in the IQAC Room.' },

    // March 2027
    {
      id: 'graduation-day',
      title: 'Graduation Day',
      startDate: '2027-03-06',
      special: true,
      description: 'At 10:00 am in the Main Auditorium, for the graduates of 2026 and their families.',
    },
    {
      id: 'cia-2-even',
      title: 'CIA Test II',
      startDate: '2027-03-08',
      endDate: '2027-03-13',
      description: 'Continuous internal assessment, 10:00 to 11:30 am, for all UG and PG classes. No test on the Ramzan holiday.',
    },
    { id: 'ramzan', title: 'Ramzan (Eid-ul-Fitr)', startDate: '2027-03-10', holiday: true },
    { id: 'college-day', title: 'College Day', startDate: '2027-03-19', special: true, description: 'Celebrations at 5:00 pm on the main ground.' },
    { id: 'good-friday', title: 'Good Friday', startDate: '2027-03-26', holiday: true },

    // April 2027
    {
      id: 'model-exams-even',
      title: 'Model Examinations',
      startDate: '2027-04-01',
      endDate: '2027-04-07',
      description: 'For final-year UG and PG students, 10:00 am to 1:00 pm.',
    },
    {
      id: 'exam-committee-apr',
      title: 'Examination Committee Meeting',
      startDate: '2027-04-08',
      description: 'At 3:00 pm in the office of the Controller of Examinations.',
    },
    { id: 'last-day-even', title: 'Last Working Day (Even Semester)', startDate: '2027-04-09' },
    { id: 'tamil-new-year', title: 'Tamil New Year & Ambedkar Jayanthi', startDate: '2027-04-14', holiday: true },
    {
      id: 'semester-exams-even',
      title: 'Semester Examinations',
      startDate: '2027-04-19',
      endDate: '2027-05-08',
      description: 'End-semester examinations for all UG and PG programmes, 10:00 am to 1:00 pm. Bring your hall ticket and college ID card.',
    },

    // May 2027
    { id: 'may-day', title: 'May Day', startDate: '2027-05-01', holiday: true },
    {
      id: 'central-valuation-may',
      title: 'Central Valuation',
      startDate: '2027-05-10',
      endDate: '2027-05-15',
      description: 'Valuation of answer scripts at the Valuation Centre, Block A, by faculty on valuation duty.',
    },
    { id: 'bakrid', title: 'Bakrid', startDate: '2027-05-17', holiday: true },
    {
      id: 'summer-vacation',
      title: 'Summer Vacation',
      startDate: '2027-05-18',
      endDate: '2027-05-31',
      holiday: true,
      description: 'The college reopens in June for the 2027-28 academic year.',
    },
    {
      id: 'results-even',
      title: 'Even-Semester Results',
      startDate: '2027-05-28',
      description: 'Results are published on the website under Examination › Results.',
    },
  ],
}

/** Every academic year with a calendar, the latest first. */
export const academicCalendars: AcademicCalendar[] = [academicCalendar2026, academicCalendar2025]
