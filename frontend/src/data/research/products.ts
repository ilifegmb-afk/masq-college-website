import type { ResearchProduct } from '@/types/research'

// Placeholder research outputs, newest first - the backend will supply the real list.
export const researchProducts: ResearchProduct[] = [
  { id: 'patent-corrosion', type: 'patent', title: 'Eco-Friendly Corrosion Inhibitor from Plant Extracts', by: 'Dr. T. Ramesh, Dr. K. Nasreen Banu', year: '2025' },
  { id: 'paper-nanoparticles', type: 'publication', title: 'Green Synthesis of Silver Nanoparticles Using Neem Leaf Extract', by: 'Dr. K. Nasreen Banu', year: '2025' },
  { id: 'book-cost-accounting', type: 'book', title: 'Fundamentals of Cost Accounting', by: 'Dr. R. Senthil Kumar', year: '2024' },
  { id: 'paper-digital-payments', type: 'publication', title: 'Digital Payments and Small Retailers in Tier-2 Cities', by: 'Dr. M. Abdul Rahman', year: '2024' },
  { id: 'project-shg', type: 'project', title: 'Financial Literacy Among Rural Women Self-Help Groups', by: 'Dr. S. Fathima Begum', year: '2024' },
  { id: 'project-water', type: 'project', title: 'Water Quality of Village Ponds in the District', by: 'Dr. T. Ramesh', year: '2023' },
]
