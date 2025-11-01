'use client';

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { ResumeData, ResumeExperience, createEmptyResume, generateId } from '../resume';
import { sampleResume } from '../sample-resume';
import { TemplateKey } from '@/components/templates/types';

type ScoreInsight = {
  focus: string;
  suggestion: string;
};

export type ResumeScore = {
  overall: number;
  highlights: ScoreInsight[];
};

export interface ResumeStore {
  resume: ResumeData;
  selectedTemplate: TemplateKey;
  score: ResumeScore | null;
  isScoring: boolean;
  setResume: (resume: ResumeData) => void;
  setBasics: (payload: ResumeData['basics']) => void;
  importSample: () => void;
  addExperience: () => void;
  updateExperience: (experienceId: string, payload: Partial<Omit<ResumeExperience, 'id'>>) => void;
  updateExperienceBullet: (experienceId: string, bulletIndex: number, value: string) => void;
  addExperienceBullet: (experienceId: string) => void;
  removeExperienceBullet: (experienceId: string, bulletIndex: number) => void;
  reorderExperience: (experienceId: string, targetId: string) => void;
  setSkills: (skills: string[]) => void;
  setScore: (score: ResumeScore | null) => void;
  setIsScoring: (value: boolean) => void;
  setSelectedTemplate: (template: TemplateKey) => void;
  hydrate: (resume: ResumeData) => void;
}

const moveItem = <T,>(items: T[], from: number, to: number) => {
  const clone = [...items];
  const [item] = clone.splice(from, 1);
  clone.splice(to, 0, item);
  return clone;
};

export const useResumeStore = create<ResumeStore>()(
  devtools((set, get) => ({
    resume: sampleResume,
    selectedTemplate: 'clean',
    score: null,
    isScoring: false,
    setResume: (resume) => set({ resume }),
    hydrate: (resume) => set({ resume }),
    setBasics: (basics) =>
      set((state) => ({
        resume: { ...state.resume, basics }
      })),
    importSample: () => set({ resume: sampleResume }),
    addExperience: () =>
      set((state) => ({
        resume: {
          ...state.resume,
          experience: [
            ...state.resume.experience,
            {
              id: generateId(),
              role: 'New Role',
              company: 'Company',
              startDate: '2024',
              endDate: 'Present',
              bullets: ['Describe your impact']
            }
          ]
        }
      })),
    updateExperience: (experienceId, payload) =>
      set((state) => ({
        resume: {
          ...state.resume,
          experience: state.resume.experience.map((exp) =>
            exp.id === experienceId ? { ...exp, ...payload } : exp
          )
        }
      })),
    updateExperienceBullet: (experienceId, bulletIndex, value) =>
      set((state) => ({
        resume: {
          ...state.resume,
          experience: state.resume.experience.map((exp) => {
            if (exp.id !== experienceId) return exp;
            const bullets = [...exp.bullets];
            bullets[bulletIndex] = value;
            return { ...exp, bullets };
          })
        }
      })),
    addExperienceBullet: (experienceId) =>
      set((state) => ({
        resume: {
          ...state.resume,
          experience: state.resume.experience.map((exp) =>
            exp.id === experienceId
              ? { ...exp, bullets: [...exp.bullets, 'New accomplishment'] }
              : exp
          )
        }
      })),
    removeExperienceBullet: (experienceId, bulletIndex) =>
      set((state) => ({
        resume: {
          ...state.resume,
          experience: state.resume.experience.map((exp) => {
            if (exp.id !== experienceId) return exp;
            const bullets = exp.bullets.filter((_, index) => index !== bulletIndex);
            return { ...exp, bullets: bullets.length ? bullets : ['Describe your impact'] };
          })
        }
      })),
    reorderExperience: (experienceId, targetId) => {
      const { resume } = get();
      const fromIndex = resume.experience.findIndex((exp) => exp.id === experienceId);
      const toIndex = resume.experience.findIndex((exp) => exp.id === targetId);
      if (fromIndex === -1 || toIndex === -1) return;
      const experience = moveItem(resume.experience, fromIndex, toIndex);
      set({
        resume: {
          ...resume,
          experience
        }
      });
    },
    setSkills: (skills) =>
      set((state) => ({
        resume: {
          ...state.resume,
          skills
        }
      })),
    setScore: (score) => set({ score }),
    setIsScoring: (value) => set({ isScoring: value }),
    setSelectedTemplate: (template) => set({ selectedTemplate: template })
  }))
);
