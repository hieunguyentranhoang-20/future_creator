import { ResumeData } from './resume';

export const sampleResume: ResumeData = {
  basics: {
    name: 'Alex Future',
    headline: 'Product Designer & Systems Thinker',
    email: 'alex.future@example.com',
    phone: '+1 (555) 010-2020',
    location: 'San Francisco, CA',
    summary:
      'Product designer with 7+ years crafting end-to-end experiences across B2B SaaS and productivity. Blends systems thinking with rapid experimentation to ship lovable workflows.'
  },
  experience: [
    {
      id: 'exp-1',
      role: 'Lead Product Designer',
      company: 'Orbit Labs',
      startDate: '2021',
      endDate: 'Present',
      bullets: [
        'Led redesign of cross-platform workspace, improving activation by 28% and weekly retention by 16%.',
        'Partnered with research to synthesize 40+ customer interviews into a roadmap grounded in Jobs-to-be-Done.',
        'Developed design ops rituals that cut delivery time from concept to ship by 30%.'
      ]
    },
    {
      id: 'exp-2',
      role: 'Product Designer',
      company: 'Flowstate',
      startDate: '2018',
      endDate: '2021',
      bullets: [
        'Shipped automation builder used by 5k+ teams with NPS 62 and support tickets reduced by 35%.',
        'Introduced component library and accessibility checklist adopted across 4 product lines.',
        'Mentored 3 designers and co-created guild rituals for critiques and pair sketching.'
      ]
    },
    {
      id: 'exp-3',
      role: 'UX Designer',
      company: 'Nova Studio',
      startDate: '2015',
      endDate: '2018',
      bullets: [
        'Designed onboarding for analytics suite that grew self-serve conversions by 22%.',
        'Piloted continuous discovery program with PM + Eng to maintain monthly customer cadence.',
        'Introduced blueprint templates now used by 20+ client teams.'
      ]
    }
  ],
  education: [
    {
      school: 'Rhode Island School of Design',
      degree: 'BFA Industrial Design',
      startYear: '2011',
      endYear: '2015'
    }
  ],
  skills: ['Design Systems', 'Prototyping', 'User Research', 'Workshop Facilitation', 'Design Ops']
};
