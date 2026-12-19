import type { AcademicCalendar } from '@/types/calendar'

// Placeholder academic calendar for 2025-26, the year before the current one, so the page has a past year to switch to:
// the backend will supply the real ones. Same rules as calendar.ts: festival holidays follow the usual Tamil Nadu list
// (the moon-sighted ones, Ramzan and Bakrid, are estimates) and Sundays need no entry.
export const academicCalendar2025: AcademicCalendar = {
  year: '2025-2026',
  firstMonth: '2025-06',
  note: 'Dates may change. Any change is announced on the noticeboard.',
  entries: [
    // June 2025
    {
      id: '2025-college-reopens',
      title: 'College Reopens',
      startDate: '2025-06-02',
      description: 'All teaching and non-teaching staff report for duty. First-year admissions continue in the admission office.',
    },
    {
      id: '2025-staff-council-jun',
      title: 'Staff Council Meeting',
      startDate: '2025-06-04',
      description: 'At 10:30 am in the Seminar Hall for all teaching staff, to plan the year: timetable, workload and the college committees.',
    },
    { id: '2025-bakrid', title: 'Bakrid', startDate: '2025-06-07', holiday: true },
    {
      id: '2025-senior-classes-begin',
      title: 'Classes Begin (II & III Year)',
      startDate: '2025-06-09',
      description: 'Regular classes begin for II and III year UG and II year PG students.',
    },
    {
      id: '2025-hod-meeting-jun',
      title: 'HOD Meeting',
      startDate: '2025-06-13',
      description: "At 11:00 am in the Principal's Conference Hall: teaching plans and syllabus coverage for the odd semester.",
    },
    {
      id: '2025-yoga-day',
      title: 'International Yoga Day',
      startDate: '2025-06-21',
      special: true,
      description: 'Common yoga session for students and staff at 7:00 am on the main ground, led by the NSS and the Physical Education department.',
    },

    // July 2025
    {
      id: '2025-orientation',
      title: 'First-Year Orientation',
      startDate: '2025-07-01',
      description: 'Welcome programme for first-year students and their parents at 10:00 am in the Main Auditorium.',
    },
    {
      id: '2025-first-year-classes',
      title: 'Classes Begin (I Year)',
      startDate: '2025-07-02',
      description: 'Regular classes begin for I year UG and PG students.',
    },
    { id: '2025-iqac-meeting-jul', title: 'IQAC Meeting', startDate: '2025-07-18', description: 'At 3:00 pm in the IQAC Room.' },
    {
      id: '2025-associations',
      title: 'Department Associations Inauguration',
      startDate: '2025-07-25',
      description: 'Each department inaugurates its student association for the year, in its own seminar hall from 2:00 pm.',
    },
    {
      id: '2025-cia-1-odd',
      title: 'CIA Test I',
      startDate: '2025-07-28',
      endDate: '2025-07-31',
      description: 'First continuous internal assessment test of the odd semester, in the regular class hours.',
    },

    // August 2025
    {
      id: '2025-independence-day',
      title: 'Independence Day',
      startDate: '2025-08-15',
      holiday: true,
      special: true,
      description: 'Flag hoisting at 8:30 am on the main ground. Students and staff attend in uniform.',
    },
    { id: '2025-krishna-jayanthi', title: 'Krishna Jayanthi', startDate: '2025-08-16', holiday: true },
    {
      id: '2025-ptm-odd',
      title: 'Parent–Teacher Meeting',
      startDate: '2025-08-23',
      description: 'Parents meet the class mentors from 10:00 am to discuss attendance and the CIA Test I marks.',
    },
    { id: '2025-vinayakar-chathurthi', title: 'Vinayakar Chathurthi', startDate: '2025-08-27', holiday: true },

    // September 2025
    { id: '2025-milad-un-nabi', title: 'Milad-un-Nabi', startDate: '2025-09-05', holiday: true },
    {
      id: '2025-teachers-day',
      title: "Teachers' Day",
      startDate: '2025-09-05',
      special: true,
      description: 'As 5 September is a holiday this year, the students honour their teachers on Thursday 4 September at 2:00 pm in the Main Auditorium.',
    },
    {
      id: '2025-cia-2-odd',
      title: 'CIA Test II',
      startDate: '2025-09-15',
      endDate: '2025-09-18',
      description: 'Second continuous internal assessment test of the odd semester, in the regular class hours.',
    },
    {
      id: '2025-hod-meeting-sep',
      title: 'HOD Meeting',
      startDate: '2025-09-24',
      description: "At 11:00 am in the Principal's Conference Hall: CIA results and the plan for the model examinations.",
    },

    // October 2025
    { id: '2025-ayudha-pooja', title: 'Ayudha Pooja', startDate: '2025-10-01', holiday: true },
    { id: '2025-vijayadasami', title: 'Vijayadasami & Gandhi Jayanti', startDate: '2025-10-02', holiday: true },
    {
      id: '2025-sports-meet',
      title: 'Annual Sports Meet',
      startDate: '2025-10-10',
      special: true,
      description: 'Track and field events from 8:00 am on the main ground; the prizes are given away at 4:00 pm.',
    },
    {
      id: '2025-model-exams-odd',
      title: 'Model Examinations',
      startDate: '2025-10-13',
      endDate: '2025-10-17',
      description: 'Model examinations for all classes, on the pattern of the semester examinations.',
    },
    { id: '2025-deepavali', title: 'Deepavali', startDate: '2025-10-20', holiday: true },
    {
      id: '2025-exam-committee-odd',
      title: 'Examination Committee Meeting',
      startDate: '2025-10-24',
      description: 'At 3:00 pm in the Controller of Examinations office, to finalise the semester examination schedule.',
    },
    { id: '2025-last-day-odd', title: 'Last Working Day (Odd Semester)', startDate: '2025-10-31' },

    // November 2025
    {
      id: '2025-practicals-odd',
      title: 'Practical Examinations',
      startDate: '2025-11-03',
      endDate: '2025-11-08',
      description: 'Practical examinations in the laboratories, as per the schedule each department publishes.',
    },
    {
      id: '2025-semester-exams-odd',
      title: 'Semester Examinations',
      startDate: '2025-11-12',
      endDate: '2025-12-06',
      description: 'Odd-semester examinations. Forenoon session 10:00 am to 1:00 pm, afternoon session 2:00 pm to 5:00 pm.',
    },

    // December 2025
    {
      id: '2025-valuation-odd',
      title: 'Central Valuation',
      startDate: '2025-12-08',
      endDate: '2025-12-13',
      description: 'Valuation of answer scripts at the Valuation Centre, Block A, by faculty on valuation duty.',
    },
    {
      id: '2025-hod-meeting-dec',
      title: 'HOD Meeting',
      startDate: '2025-12-15',
      description: "At 11:00 am in the Principal's Conference Hall: the even-semester timetable and the result analysis.",
    },
    {
      id: '2025-fdp',
      title: 'Faculty Development Programme',
      startDate: '2025-12-17',
      endDate: '2025-12-19',
      description: 'Three-day programme on outcome-based education for all teaching staff, in the Seminar Hall.',
    },
    {
      id: '2025-christmas-vacation',
      title: 'Christmas Vacation',
      startDate: '2025-12-22',
      endDate: '2026-01-03',
      holiday: true,
      description: 'Christmas and New Year holidays. The office stays open on working days for certificates and fee payment.',
    },

    // January 2026
    { id: '2025-even-semester-begins', title: 'Even Semester Begins', startDate: '2026-01-05', description: 'Classes begin for the even semester.' },
    {
      id: '2025-staff-council-jan',
      title: 'Staff Council Meeting',
      startDate: '2026-01-07',
      description: 'At 10:30 am in the Seminar Hall, to plan the even semester.',
    },
    {
      id: '2025-results-odd',
      title: 'Odd-Semester Results',
      startDate: '2026-01-09',
      description: 'Results are published on the college website and on the noticeboard.',
    },
    {
      id: '2025-pongal',
      title: 'Pongal Holidays',
      startDate: '2026-01-14',
      endDate: '2026-01-17',
      holiday: true,
      description: 'Bhogi, Pongal, Thiruvalluvar Day and Uzhavar Thirunal.',
    },
    {
      id: '2025-republic-day',
      title: 'Republic Day',
      startDate: '2026-01-26',
      holiday: true,
      special: true,
      description: 'Flag hoisting at 8:30 am on the main ground, followed by the NCC parade.',
    },
    {
      id: '2025-cia-1-even',
      title: 'CIA Test I',
      startDate: '2026-01-28',
      endDate: '2026-01-31',
      description: 'First continuous internal assessment test of the even semester, in the regular class hours.',
    },

    // February 2026
    {
      id: '2025-cultural-fest',
      title: 'Annual Cultural Fest',
      startDate: '2026-02-06',
      special: true,
      description: 'Inter-collegiate cultural festival from 9:00 am in the Main Auditorium and the open-air theatre.',
    },
    {
      id: '2025-ptm-even',
      title: 'Parent–Teacher Meeting',
      startDate: '2026-02-14',
      description: 'Parents meet the class mentors from 10:00 am to discuss attendance and the CIA Test I marks.',
    },
    {
      id: '2025-national-seminar',
      title: 'National Seminar',
      startDate: '2026-02-19',
      description: 'National seminar on emerging trends in the sciences, in the Seminar Hall from 9:30 am.',
    },
    {
      id: '2025-graduation-day',
      title: 'Graduation Day',
      startDate: '2026-02-27',
      special: true,
      description: 'Degrees are conferred on the graduates of 2025 at 10:00 am in the Main Auditorium.',
    },

    // March 2026
    {
      id: '2025-cia-2-even',
      title: 'CIA Test II',
      startDate: '2026-03-02',
      endDate: '2026-03-05',
      description: 'Second continuous internal assessment test of the even semester, in the regular class hours.',
    },
    { id: '2025-college-day', title: 'College Day', startDate: '2026-03-13', special: true, description: 'Celebrations at 5:00 pm on the main ground.' },
    { id: '2025-telugu-new-year', title: 'Telugu New Year', startDate: '2026-03-19', holiday: true },
    { id: '2025-ramzan', title: 'Ramzan (Eid-ul-Fitr)', startDate: '2026-03-21', holiday: true },
    {
      id: '2025-model-exams-even',
      title: 'Model Examinations',
      startDate: '2026-03-23',
      endDate: '2026-03-27',
      description: 'Model examinations for all classes, on the pattern of the semester examinations.',
    },
    { id: '2025-mahavir-jayanthi', title: 'Mahavir Jayanthi', startDate: '2026-03-31', holiday: true },

    // April 2026
    { id: '2025-good-friday', title: 'Good Friday', startDate: '2026-04-03', holiday: true },
    {
      id: '2025-exam-committee-even',
      title: 'Examination Committee Meeting',
      startDate: '2026-04-06',
      description: 'At 3:00 pm in the Controller of Examinations office, to finalise the semester examination schedule.',
    },
    { id: '2025-last-day-even', title: 'Last Working Day (Even Semester)', startDate: '2026-04-10' },
    { id: '2025-tamil-new-year', title: 'Tamil New Year & Ambedkar Jayanthi', startDate: '2026-04-14', holiday: true },
    {
      id: '2025-semester-exams-even',
      title: 'Semester Examinations',
      startDate: '2026-04-15',
      endDate: '2026-05-08',
      description: 'Even-semester examinations. Forenoon session 10:00 am to 1:00 pm, afternoon session 2:00 pm to 5:00 pm.',
    },

    // May 2026
    { id: '2025-may-day', title: 'May Day', startDate: '2026-05-01', holiday: true },
    {
      id: '2025-valuation-even',
      title: 'Central Valuation',
      startDate: '2026-05-11',
      endDate: '2026-05-16',
      description: 'Valuation of answer scripts at the Valuation Centre, Block A, by faculty on valuation duty.',
    },
    {
      id: '2025-summer-vacation',
      title: 'Summer Vacation',
      startDate: '2026-05-18',
      endDate: '2026-05-31',
      holiday: true,
      description: 'The college reopens in June for the 2026-2027 academic year.',
    },
    { id: '2025-bakrid-2026', title: 'Bakrid', startDate: '2026-05-27', holiday: true },
    {
      id: '2025-results-even',
      title: 'Even-Semester Results',
      startDate: '2026-05-29',
      description: 'Results are published on the college website and on the noticeboard.',
    },
  ],
}
