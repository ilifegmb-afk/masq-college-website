import type { ContactContent } from '@/types/contact'

// Placeholder Contact Us content - the backend will supply the real one. The college's name, address, main phone and
// email are not here: they are the institute's, from GET /api/institute.
// Office phone numbers and emails are placeholders.
export const contactContent: ContactContent = {
  // Shown under the main phone, so the Phone row lists two numbers. Placeholder.
  phones: ['+91 98765 43210'],
  offices: [
    { id: 'principal', name: "Principal's Office", phone: '+91 431 240 0101', email: 'principal@masqcollege.edu.in' },
    { id: 'admission', name: 'Admission Office', phone: '+91 431 240 0102', email: 'admissions@masqcollege.edu.in' },
    { id: 'examination', name: 'Controller of Examinations', phone: '+91 431 240 0103', email: 'coe@masqcollege.edu.in' },
    { id: 'placement', name: 'Placement Cell', phone: '+91 431 240 0104', email: 'placement@masqcollege.edu.in' },
  ],
  hours: [
    { days: 'Monday - Friday', weekdays: [1, 2, 3, 4, 5], opens: '09:30', closes: '16:30' },
    { days: 'Saturday', weekdays: [6], opens: '09:30', closes: '13:00' },
    { days: 'Sunday', weekdays: [0] },
  ],
  timeZone: 'Asia/Kolkata',
  hoursNote: 'Closed on government holidays.',
  form: {
    title: 'Send us a message',
    description: 'Fill in the form and the right office will reply to you within two working days.',
    subjects: ['Admissions', 'Courses & Programmes', 'Examinations & Results', 'Fees & Scholarships', 'Placement', 'Hostel & Transport', 'Other'],
  },
  map: {
    intro: {
      title: 'Find us on the map',
      highlight: 'map',
      description: 'The campus is open to visitors during office hours. Please carry an ID card.',
    },
  },
}
