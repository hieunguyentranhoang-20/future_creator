"use client";
import { create } from "zustand";

export type Resume = {
  basics: { name: string; title?: string; email?: string; phone?: string; location?: string; links?: string[] };
  summary?: string;
  skills?: string[];
  experience?: any[];
  projects?: any[];
  education?: any[];
  locale?: "en" | "vi";
};

type State = {
  resume: Resume;
  goal: string;
  setResume: (r: Partial<Resume>) => void;
  setGoal: (g: string) => void;
};

export const useResume = create<State>((set) => ({
  resume: { basics: { name: "" }, summary: "", skills: [], experience: [], projects: [], education: [], locale: "en" },
  goal: "SWE Intern",
  setResume: (r) => set((s) => ({ resume: { ...s.resume, ...r, basics: { ...s.resume.basics, ...(r.basics || {}) } } })),
  setGoal: (g) => set({ goal: g }),
}));
