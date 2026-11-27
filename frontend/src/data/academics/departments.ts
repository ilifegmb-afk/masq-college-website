import type { Department, ELearningResource, Facility } from '@/types/academics'

// Placeholder departments - the backend will supply the real ones.
// category is 'aided' or 'self-finance' (see categories.ts); stream is 'arts', 'languages' or 'science'
// (streams.ts), which groups the departments in the Academics menu. The same subject can have one department of each.
// Photos reuse the Unsplash images already in public/images/ (see src/data/home.ts for credits).
// Icons in public/images/departments/icons/ were drawn from Tabler Icons (MIT licence) in the brand colours;
// replace any of them with the college's own PNGs.

/** National e-learning platforms every department points students to. */
const commonELearning: ELearningResource[] = [
  {
    id: 'swayam',
    title: 'SWAYAM',
    description: 'Free online courses from Indian universities and institutes; credits can be transferred to your degree.',
    type: 'course',
    url: 'https://swayam.gov.in/',
  },
  {
    id: 'ndli',
    title: 'National Digital Library of India',
    description: 'E-books, journals, theses and question papers, free with your college login.',
    type: 'library',
    url: 'https://ndl.iitkgp.ac.in/',
  },
]

/** Facilities every department has; the backend will send each department's own list. */
const commonFacilities = (slug: string): Facility[] => [
  {
    id: `${slug}-classrooms`,
    name: 'Smart Classrooms',
    description: 'Classrooms with projectors and audio systems for presentations and seminars.',
    imageUrl: '/images/gallery/g2.jpg',
  },
  {
    id: `${slug}-library`,
    name: 'Department Library',
    description: 'Textbooks, reference books and journals for the department, open to all its students.',
    imageUrl: '/images/gallery/g3.jpg',
  },
]

/**
 * A placeholder department built from its own details: the id, common e-learning links and common facilities are
 * filled in. Used for the shorter entries at the end of the list.
 */
const placeholder = (department: Omit<Department, 'id' | 'eLearning' | 'infrastructure'>): Department => ({
  id: `dept-${department.slug}`,
  eLearning: commonELearning,
  infrastructure: commonFacilities(department.slug),
  ...department,
})

export const departments: Department[] = [
  {
    id: 'dept-commerce',
    slug: 'commerce',
    name: 'Commerce',
    title: 'PG & Research Department of Commerce',
    category: 'aided',
    stream: 'arts',
    imageUrl: '/images/categories/commerce.jpg',
    iconUrl: '/images/departments/icons/commerce.png',
    established: 1985,
    about: [
      'The Department of Commerce is one of the oldest and largest departments of the college. It began with an undergraduate programme and has grown into a research department offering undergraduate, postgraduate and doctoral programmes.',
      'Students learn accounting, taxation, banking, finance and business law through classroom teaching, case studies, industrial visits and internships. The department runs a Commerce Association, a Finance Club and regular workshops on Tally, GST filing and the stock market.',
    ],
    vision: 'To develop commerce graduates who are skilled, ethical and ready to lead in business and public life.',
    mission: [
      'Offer an up-to-date curriculum that links theory with practice.',
      'Build skills in accounting software, taxation and financial analysis.',
      'Encourage research and entrepreneurship among students and staff.',
    ],
    eLearning: [
      {
        id: 'epgp-commerce',
        title: 'e-PG Pathshala: Commerce',
        description: 'UGC postgraduate e-content: modules on accounting, finance and business economics.',
        type: 'notes',
        url: 'https://epgp.inflibnet.ac.in/',
      },
      {
        id: 'nptel-finance',
        title: 'NPTEL: Financial Accounting',
        description: 'Video lectures from IIT faculty on financial accounting and analysis.',
        type: 'video',
        url: 'https://nptel.ac.in/',
      },
      ...commonELearning,
    ],
    infrastructure: [
      {
        id: 'commerce-lab',
        name: 'Computer & Tally Lab',
        description: '60 systems with Tally Prime, MS Office and GST software for practical sessions.',
        imageUrl: '/images/gallery/g4.jpg',
      },
      {
        id: 'commerce-classrooms',
        name: 'Smart Classrooms',
        description: 'Six classrooms with projectors and audio systems for interactive teaching.',
        imageUrl: '/images/gallery/g2.jpg',
      },
      {
        id: 'commerce-library',
        name: 'Department Library',
        description: 'Over 4,000 books and back volumes of journals on commerce, finance and management.',
        imageUrl: '/images/gallery/g3.jpg',
      },
    ],
  },
  {
    id: 'dept-commerce-ca',
    slug: 'commerce-computer-applications',
    name: 'Commerce (Computer Applications)',
    title: 'Department of Commerce (Computer Applications)',
    category: 'self-finance',
    stream: 'arts',
    imageUrl: '/images/categories/commerce.jpg',
    iconUrl: '/images/departments/icons/commerce-computer-applications.png',
    established: 2008,
    about: [
      'The self-financing Department of Commerce runs B.Com. courses that combine commerce with computer applications and professional accounting.',
      'Students train on accounting software, take part in commerce fests and complete internships with audit firms and banks.',
    ],
    vision: 'To prepare job-ready commerce graduates with strong practical and digital skills.',
    mission: [
      'Blend commerce with computer and professional accounting skills.',
      'Give every student hands-on practice with accounting software.',
      'Build links with industry for internships and placements.',
    ],
    eLearning: [
      {
        id: 'nptel-accounting',
        title: 'NPTEL: Accounting & Finance',
        description: 'Video lectures on accounting, auditing and corporate finance.',
        type: 'video',
        url: 'https://nptel.ac.in/',
      },
      ...commonELearning,
    ],
    infrastructure: [
      {
        id: 'commerce-sf-lab',
        name: 'Accounting Software Lab',
        description: '50 systems with Tally Prime and GST software for practical classes.',
        imageUrl: '/images/gallery/g4.jpg',
      },
      {
        id: 'commerce-sf-classrooms',
        name: 'Smart Classrooms',
        description: 'Classrooms with projectors for case-study and presentation sessions.',
        imageUrl: '/images/gallery/g2.jpg',
      },
    ],
  },
  {
    id: 'dept-computer-science',
    slug: 'computer-science',
    name: 'Computer Science',
    title: 'Department of Computer Science',
    category: 'self-finance',
    stream: 'science',
    imageUrl: '/images/categories/computing.jpg',
    iconUrl: '/images/departments/icons/computer-science.png',
    established: 1998,
    about: [
      'The Department of Computer Science trains students in programming, data structures, databases, networking and emerging areas such as data science and artificial intelligence.',
      'Every student completes a software project in the final year. The department holds coding contests, hackathons and placement training with industry partners.',
    ],
    vision: 'To produce competent computing professionals who solve real problems with technology.',
    mission: [
      'Teach strong programming and problem-solving fundamentals.',
      'Give hands-on exposure to current tools and platforms.',
      'Prepare students for careers, higher studies and research.',
    ],
    eLearning: [
      {
        id: 'nptel-cs',
        title: 'NPTEL: Computer Science',
        description: 'Video courses on programming, algorithms, databases and machine learning.',
        type: 'video',
        url: 'https://nptel.ac.in/',
      },
      {
        id: 'spoken-tutorial',
        title: 'Spoken Tutorial (IIT Bombay)',
        description: 'Step-by-step tutorials for Python, Java, C, Linux and other open-source software.',
        type: 'course',
        url: 'https://spoken-tutorial.org/',
      },
      ...commonELearning,
    ],
    infrastructure: [
      {
        id: 'cs-lab',
        name: 'Programming Labs',
        description: 'Three labs with 120 systems, high-speed internet and licensed development tools.',
        imageUrl: '/images/gallery/g4.jpg',
      },
      {
        id: 'cs-classrooms',
        name: 'Smart Classrooms',
        description: 'Classrooms with projectors for live coding demonstrations.',
        imageUrl: '/images/gallery/g2.jpg',
      },
      {
        id: 'cs-server',
        name: 'Server & Networking Room',
        description: 'A dedicated room for networking practicals and hosting student projects.',
      },
    ],
  },
  {
    id: 'dept-computer-applications',
    slug: 'computer-applications',
    name: 'Computer Applications',
    title: 'Department of Computer Applications',
    category: 'self-finance',
    stream: 'science',
    imageUrl: '/images/gallery/g4.jpg',
    iconUrl: '/images/departments/icons/computer-applications.png',
    established: 2001,
    about: [
      'The Department of Computer Applications offers BCA and MCA, with a focus on software development, web and mobile applications, and databases.',
      'Students build a project in every year of study and do internships with IT companies.',
    ],
    vision: 'To develop skilled software professionals who build useful applications.',
    mission: [
      'Teach application development with current tools and frameworks.',
      'Make project work part of every semester.',
      'Prepare students for IT careers and higher studies.',
    ],
    eLearning: [
      {
        id: 'spoken-tutorial-ca',
        title: 'Spoken Tutorial (IIT Bombay)',
        description: 'Step-by-step tutorials for Java, Python, PHP, databases and Linux.',
        type: 'course',
        url: 'https://spoken-tutorial.org/',
      },
      {
        id: 'nptel-programming',
        title: 'NPTEL: Programming & Software Engineering',
        description: 'Video courses on programming, software engineering and databases.',
        type: 'video',
        url: 'https://nptel.ac.in/',
      },
      ...commonELearning,
    ],
    infrastructure: [
      {
        id: 'ca-lab',
        name: 'Software Development Lab',
        description: '80 systems with development tools, database servers and high-speed internet.',
        imageUrl: '/images/gallery/g4.jpg',
      },
      {
        id: 'ca-project-lab',
        name: 'Project Lab',
        description: 'A lab set aside for final-year and MCA project work.',
      },
    ],
  },
  {
    id: 'dept-business-administration',
    slug: 'business-administration',
    name: 'Business Administration',
    title: 'Department of Business Administration',
    category: 'self-finance',
    stream: 'arts',
    imageUrl: '/images/categories/management.jpg',
    iconUrl: '/images/departments/icons/business-administration.png',
    established: 2004,
    about: [
      'The Department of Business Administration prepares students for management roles through courses in marketing, human resources, finance and operations.',
      'Learning goes beyond the classroom with management fests, business plan contests, guest lectures by industry leaders and summer internships.',
    ],
    vision: 'To nurture responsible managers and entrepreneurs with a global outlook.',
    mission: [
      'Combine management theory with live projects and case studies.',
      'Develop leadership, communication and teamwork.',
      'Support student start-up ideas through mentoring.',
    ],
    eLearning: [
      {
        id: 'nptel-management',
        title: 'NPTEL: Management',
        description: 'Courses on marketing, HR, operations and business analytics.',
        type: 'video',
        url: 'https://nptel.ac.in/',
      },
      ...commonELearning,
    ],
    infrastructure: [
      {
        id: 'bba-seminar',
        name: 'Seminar Hall',
        description: 'A 150-seat hall for guest lectures, presentations and management fests.',
        imageUrl: '/images/gallery/g2.jpg',
      },
      {
        id: 'bba-library',
        name: 'Department Library',
        description: 'Books, case collections and business magazines for reference.',
        imageUrl: '/images/gallery/g3.jpg',
      },
    ],
  },
  placeholder({
    slug: 'english',
    name: 'English',
    title: 'PG & Research Department of English',
    category: 'aided',
    stream: 'arts',
    imageUrl: '/images/categories/languages.jpg',
    iconUrl: '/images/departments/icons/english.png',
    established: 1982,
    about: [
      'The Department of English teaches English language and literature to every undergraduate student and offers B.A., M.A. and research programmes in English.',
      'A language lab, a literary association and an annual inter-collegiate fest help students build fluency and confidence.',
    ],
    vision: 'To develop students who read widely, think critically and communicate with clarity.',
    mission: [
      'Teach literature from many cultures alongside practical communication skills.',
      'Encourage creative writing, debate and research.',
    ],
  }),
  placeholder({
    slug: 'tamil',
    name: 'Tamil',
    title: 'Department of Tamil',
    category: 'aided',
    stream: 'languages',
    imageUrl: '/images/categories/languages.jpg',
    iconUrl: '/images/departments/icons/tamil.png',
    established: 1982,
    about: [
      'The Department of Tamil teaches Tamil language and literature, from Sangam poetry to modern writing, and offers B.A. and M.A. programmes.',
      'The Tamil Mandram organises literary meets, poetry recitation and speech competitions through the year.',
    ],
    vision: 'To preserve and promote the richness of the Tamil language and its literature.',
    mission: [
      'Teach classical and modern Tamil literature.',
      'Encourage students to write and speak in Tamil with pride.',
    ],
  }),
  placeholder({
    slug: 'arabic',
    name: 'Arabic',
    title: 'Department of Arabic',
    category: 'aided',
    stream: 'languages',
    imageUrl: '/images/categories/languages.jpg',
    iconUrl: '/images/departments/icons/arabic.png',
    established: 1984,
    about: [
      'The Department of Arabic teaches Arabic language and literature to undergraduate students and offers a B.A. in Arabic.',
      'Students learn to read, write and translate Arabic, with an introduction to Islamic history and culture.',
    ],
    vision: 'To make the Arabic language and its literature accessible to students.',
    mission: [
      'Teach Arabic grammar, literature and translation.',
      'Prepare students for careers in teaching, translation and travel.',
    ],
  }),
  placeholder({
    slug: 'mathematics',
    name: 'Mathematics',
    title: 'PG & Research Department of Mathematics',
    category: 'aided',
    stream: 'science',
    imageUrl: '/images/categories/science.jpg',
    iconUrl: '/images/departments/icons/mathematics.png',
    established: 1983,
    about: [
      'The Department of Mathematics offers B.Sc., M.Sc. and Ph.D. programmes in pure and applied mathematics.',
      'Students use mathematical software in the computer lab and take part in olympiads, quiz contests and research seminars.',
    ],
    vision: 'To nurture logical thinking and problem-solving through mathematics.',
    mission: [
      'Teach both pure and applied mathematics.',
      'Encourage research and the use of mathematics in other sciences.',
    ],
  }),
  placeholder({
    slug: 'physics',
    name: 'Physics',
    title: 'Department of Physics',
    category: 'aided',
    stream: 'science',
    imageUrl: '/images/research/flasks.jpg',
    iconUrl: '/images/departments/icons/physics.png',
    established: 1984,
    about: [
      'The Department of Physics offers B.Sc. and M.Sc. programmes with well-equipped laboratories for electronics, optics and materials science.',
      'Students work on projects, attend science camps and visit research laboratories.',
    ],
    vision: 'To build a strong foundation in physics and scientific thinking.',
    mission: [
      'Teach physics through experiments and projects.',
      'Encourage students to take up research and higher studies.',
    ],
  }),
  placeholder({
    slug: 'apparel-fashion-technology',
    name: 'Apparel & Fashion Technology',
    title: 'Department of Apparel & Fashion Technology',
    category: 'self-finance',
    stream: 'science',
    imageUrl: '/images/categories/arts.jpg',
    iconUrl: '/images/departments/icons/apparel-fashion-technology.png',
    established: 2012,
    about: [
      'The Department of Apparel & Fashion Technology offers a B.Sc. covering textile science, garment construction, fashion design and merchandising.',
      'Students learn in the design studio and sewing lab, show their collections at the annual fashion show and train in garment industries.',
    ],
    vision: 'To develop skilled and creative professionals for the fashion and apparel industry.',
    mission: [
      'Teach design and garment technology through studio and lab work.',
      'Connect students with the apparel industry through internships.',
    ],
  }),
  placeholder({
    slug: 'nutrition-dietetics',
    name: 'Nutrition & Dietetics',
    title: 'Department of Nutrition & Dietetics',
    category: 'self-finance',
    stream: 'science',
    imageUrl: '/images/student-corner/cafeteria-thali.jpg',
    iconUrl: '/images/departments/icons/nutrition-dietetics.png',
    established: 2011,
    about: [
      'The Department of Nutrition & Dietetics offers B.Sc. and M.Sc. programmes in human nutrition, food science, therapeutic diets and public health nutrition.',
      'Students work in the food science lab and do internships in hospitals, diet clinics and food industries.',
    ],
    vision: 'To train nutrition professionals who promote health through food.',
    mission: [
      'Teach the science of food and nutrition with hands-on lab work.',
      'Run nutrition awareness programmes in the community.',
    ],
  }),
  placeholder({
    slug: 'psychology',
    name: 'Psychology',
    title: 'Department of Psychology',
    category: 'self-finance',
    stream: 'science',
    imageUrl: '/images/gallery/g2.jpg',
    iconUrl: '/images/departments/icons/psychology.png',
    established: 2015,
    about: [
      'The Department of Psychology offers a B.Sc. in Psychology covering general, developmental, social and counselling psychology.',
      'Students use the psychology lab for experiments and testing, and take part in counselling camps and field visits.',
    ],
    vision: 'To help students understand the human mind and behaviour and use it to serve society.',
    mission: [
      'Teach psychology through experiments, case studies and field work.',
      'Prepare students for counselling, human resources and higher studies.',
    ],
  }),
]
