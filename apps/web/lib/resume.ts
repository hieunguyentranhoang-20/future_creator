'use client';

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import {
  ResumeBasics as SchemaBasics,
  ResumeEducationItem as SchemaEducation,
  ResumeExperienceItem as SchemaExperience,
  ResumeLocale,
  ResumeProjectItem as SchemaProject,
  ResumeSchema,
  Rubric,
  Suggestion
} from '@future-creator/types/resume';
import type { TemplateKey } from '@/lib/templates';

export type ResumeData = ResumeSchema;
export type ResumeBasics = SchemaBasics;
export type ResumeExperience = SchemaExperience;
export type ResumeProject = SchemaProject;
export type ResumeEducation = SchemaEducation;
export type ResumeScore = {
  score: number;
  rubric: Rubric[];
  missingKeywords: string[];
  suggestions: Suggestion[];
};

export type PaperSize = 'A4' | 'Letter';

const defaultBasics = (): ResumeBasics => ({
  name: '',
  title: '',
  email: '',
  phone: '',
  location: '',
  links: []
});

const normalizeBasics = (value: ResumeBasics): ResumeBasics => ({
  ...defaultBasics(),
  ...value,
  links: value.links?.filter(Boolean) ?? []
});

const defaultExperience = (): ResumeExperience => ({
  company: '',
  role: '',
  start: null,
  end: null,
  bullets: ['Describe your impact'],
  tech: []
});

const defaultProject = (): ResumeProject => ({
  name: '',
  url: '',
  bullets: ['Highlight what you shipped'],
  tech: [],
  impact: ''
});

const defaultEducation = (): ResumeEducation => ({
  school: '',
  degree: '',
  start: null,
  end: null
});

export const createEmptyResume = (): ResumeData => ({
  basics: defaultBasics(),
  summary: '',
  experience: [],
  projects: [],
  education: [],
  skills: [],
  locale: 'en'
});

export const sanitizeResume = (resume: ResumeData): ResumeData => ({
  ...resume,
  basics: {
    ...resume.basics,
    links: resume.basics.links.filter(Boolean)
  },
  experience: resume.experience.map((exp) => ({
    ...exp,
    bullets: exp.bullets.filter(Boolean),
    tech: exp.tech.filter(Boolean)
  })),
  projects: resume.projects.map((project) => ({
    ...project,
    bullets: project.bullets.filter(Boolean),
    tech: project.tech.filter(Boolean)
  })),
  education: resume.education.map((edu) => ({ ...edu })),
  skills: resume.skills.filter(Boolean)
});

export interface ResumeStore {
  resume: ResumeData;
  targetRole: string;
  selectedTemplate: TemplateKey;
  paperSize: PaperSize;
  score: ResumeScore | null;
  scoreStatus: 'idle' | 'loading' | 'error' | 'success';
  scoreError: string | null;
  hydrate: (resume: ResumeData) => void;
  setBasics: (basics: ResumeBasics) => void;
  setSummary: (summary: string) => void;
  setSkills: (skills: string[]) => void;
  setSummaryAndGoal: (payload: { summary?: string; targetRole?: string }) => void;
  setSummaryAndGoal: (payload: { summary?: string; targetRole?: string }) => void;
  addExperience: () => void;
  updateExperience: (index: number, payload: Partial<ResumeExperience>) => void;
  removeExperience: (index: number) => void;
  reorderExperience: (from: number, to: number) => void;
  updateExperienceBullet: (expIndex: number, bulletIndex: number, value: string) => void;
  addExperienceBullet: (expIndex: number) => void;
  removeExperienceBullet: (expIndex: number, bulletIndex: number) => void;
  addProject: () => void;
  updateProject: (index: number, payload: Partial<ResumeProject>) => void;
  removeProject: (index: number) => void;
  addEducation: () => void;
  updateEducation: (index: number, payload: Partial<ResumeEducation>) => void;
  removeEducation: (index: number) => void;
  setLocale: (locale: ResumeLocale) => void;
  setTargetRole: (role: string) => void;
  setSelectedTemplate: (template: TemplateKey) => void;
  setPaperSize: (size: PaperSize) => void;
  setScoreState: (payload: { status: ResumeStore['scoreStatus']; score?: ResumeScore | null; error?: string | null }) => void;
}

const moveItem = <T,>(items: T[], from: number, to: number) => {
  const clone = [...items];
  const [item] = clone.splice(from, 1);
  clone.splice(to, 0, item);
  return clone;
};

export const useResumeStore = create<ResumeStore>()(
  devtools((set) => ({
    resume: createEmptyResume(),
    targetRole: 'Product Designer',
    selectedTemplate: 'clean',
    paperSize: 'A4',
    score: null,
    scoreStatus: 'idle',
    scoreError: null,
    hydrate: (resume) => set({ resume: sanitizeResume(resume) }),
    setBasics: (basics) =>
      set((state) => ({
        resume: { ...state.resume, basics: normalizeBasics(basics) }
      })),
    setSummary: (summary) =>
      set((state) => ({
        resume: { ...state.resume, summary }
      })),
    setSkills: (skills) =>
      set((state) => ({
        resume: { ...state.resume, skills }
      })),
    setSummaryAndGoal: ({ summary, targetRole: goal }) =>
      set((state) => ({
        resume: summary !== undefined ? { ...state.resume, summary } : state.resume,
        targetRole: goal !== undefined ? goal : state.targetRole
      })),
    addExperience: () =>
      set((state) => ({
        resume: { ...state.resume, experience: [...state.resume.experience, defaultExperience()] }
      })),
    updateExperience: (index, payload) =>
      set((state) => {
        const experience = state.resume.experience.map((exp, idx) => (idx === index ? { ...exp, ...payload } : exp));
        return { resume: { ...state.resume, experience } };
      }),
    removeExperience: (index) =>
      set((state) => ({
        resume: {
          ...state.resume,
          experience: state.resume.experience.filter((_, idx) => idx !== index)
        }
      })),
    reorderExperience: (from, to) =>
      set((state) => ({
        resume: {
          ...state.resume,
          experience: moveItem(state.resume.experience, from, to)
        }
      })),
    updateExperienceBullet: (expIndex, bulletIndex, value) =>
      set((state) => ({
        resume: {
          ...state.resume,
          experience: state.resume.experience.map((exp, idx) => {
            if (idx !== expIndex) return exp;
            const bullets = [...exp.bullets];
            bullets[bulletIndex] = value;
            return { ...exp, bullets };
          })
        }
      })),
    addExperienceBullet: (expIndex) =>
      set((state) => ({
        resume: {
          ...state.resume,
          experience: state.resume.experience.map((exp, idx) =>
            idx === expIndex ? { ...exp, bullets: [...exp.bullets, 'Describe your impact'] } : exp
          )
        }
      })),
    removeExperienceBullet: (expIndex, bulletIndex) =>
      set((state) => ({
        resume: {
          ...state.resume,
          experience: state.resume.experience.map((exp, idx) => {
            if (idx !== expIndex) return exp;
            const bullets = exp.bullets.filter((_, idxBullet) => idxBullet !== bulletIndex);
            return { ...exp, bullets: bullets.length ? bullets : ['Describe your impact'] };
          })
        }
      })),
    addProject: () =>
      set((state) => ({
        resume: { ...state.resume, projects: [...state.resume.projects, defaultProject()] }
      })),
    updateProject: (index, payload) =>
      set((state) => ({
        resume: {
          ...state.resume,
          projects: state.resume.projects.map((project, idx) => (idx === index ? { ...project, ...payload } : project))
        }
      })),
    removeProject: (index) =>
      set((state) => ({
        resume: { ...state.resume, projects: state.resume.projects.filter((_, idx) => idx !== index) }
      })),
    addEducation: () =>
      set((state) => ({
        resume: { ...state.resume, education: [...state.resume.education, defaultEducation()] }
      })),
    updateEducation: (index, payload) =>
      set((state) => ({
        resume: {
          ...state.resume,
          education: state.resume.education.map((edu, idx) => (idx === index ? { ...edu, ...payload } : edu))
        }
      })),
    removeEducation: (index) =>
      set((state) => ({
        resume: { ...state.resume, education: state.resume.education.filter((_, idx) => idx !== index) }
      })),
    setLocale: (locale) =>
      set((state) => ({
        resume: { ...state.resume, locale }
      })),
    setTargetRole: (targetRole) => set({ targetRole }),
    setSelectedTemplate: (selectedTemplate) => set({ selectedTemplate }),
    setPaperSize: (paperSize) => set({ paperSize }),
    setScoreState: ({ status, score = null, error = null }) => set({ scoreStatus: status, score, scoreError: error })
  }))
);
