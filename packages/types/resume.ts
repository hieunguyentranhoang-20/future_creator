export type ResumeLocale = 'en' | 'vi';

export interface ResumeBasics {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  links: string[];
}

export type MonthString = `${number}${number}${number}${number}-${number}${number}`;
export type YearString = `${number}${number}${number}${number}`;

export interface ResumeExperienceItem {
  company: string;
  role: string;
  start: MonthString | null;
  end: MonthString | null;
  bullets: string[];
  tech: string[];
}

export interface ResumeProjectItem {
  name: string;
  url: string;
  bullets: string[];
  tech: string[];
  impact: string;
}

export interface ResumeEducationItem {
  school: string;
  degree: string;
  start: YearString | null;
  end: YearString | null;
}

export interface ResumeSchema {
  basics: ResumeBasics;
  summary: string;
  experience: ResumeExperienceItem[];
  projects: ResumeProjectItem[];
  education: ResumeEducationItem[];
  skills: string[];
  locale: ResumeLocale;
}

export type RubricCriterion =
  | 'impact'
  | 'clarity'
  | 'keywords'
  | 'format'
  | 'quantification';

export interface Rubric {
  criterion: RubricCriterion;
  score: number;
  max: number;
  comment: string;
}
