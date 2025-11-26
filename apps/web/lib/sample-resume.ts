import { ResumeData } from './resume';

export const sampleResume: ResumeData = {
  basics: {
    name: 'Alex Future',
    title: 'Product Designer & Systems Thinker',
    email: 'alex.future@example.com',
    phone: '+1 (555) 010-2020',
    location: 'San Francisco, CA',
    links: ['linkedin.com/in/alexfuture']
  },
  summary:
    'Product designer with 7+ years crafting end-to-end experiences across B2B SaaS and productivity. Blends systems thinking with rapid experimentation to ship lovable workflows.',
  experience: [
    {
      role: 'Lead Product Designer',
      company: 'Orbit Labs',
      start: '2021-01',
      end: null,
      bullets: [
        'Led redesign of cross-platform workspace, improving activation by 28% and weekly retention by 16%.',
        'Partnered with research to synthesize 40+ customer interviews into a roadmap grounded in Jobs-to-be-Done.',
        'Developed design ops rituals that cut delivery time from concept to ship by 30%.'
      ],
      tech: ['Figma', 'React']
    },
    {
      role: 'Product Designer',
      company: 'Flowstate',
      start: '2018-06',
      end: '2021-01',
      bullets: [
        'Shipped automation builder used by 5k+ teams with NPS 62 and support tickets reduced by 35%.',
        'Introduced component library and accessibility checklist adopted across 4 product lines.',
        'Mentored 3 designers and co-created guild rituals for critiques and pair sketching.'
      ],
      tech: ['Design systems']
    },
    {
      role: 'UX Designer',
      company: 'Nova Studio',
      start: '2015-05',
      end: '2018-05',
      bullets: [
        'Designed onboarding for analytics suite that grew self-serve conversions by 22%.',
        'Piloted continuous discovery program with PM + Eng to maintain monthly customer cadence.',
        'Introduced blueprint templates now used by 20+ client teams.'
      ],
      tech: []
    }
  ],
  projects: [
    {
      name: 'Workshop OS',
      url: 'https://workshop.os',
      bullets: ['Built a repeatable facilitation kit adopted by 15 internal teams in 60 days.'],
      tech: ['React', 'TypeScript'],
      impact: 'Cut onboarding time for facilitators by 40%'
    }
  ],
  education: [
    {
      school: 'Rhode Island School of Design',
      degree: 'BFA Industrial Design',
      start: '2011',
      end: '2015'
    }
  ],
  skills: ['Design Systems', 'Prototyping', 'User Research', 'Workshop Facilitation', 'Design Ops'],
  locale: 'en'
};
