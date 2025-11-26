export type ResumeLocale = 'en' | 'vi';

export type MonthString = `${number}${number}${number}${number}-${number}${number}`;
export type YearString = `${number}${number}${number}${number}`;

export interface ResumeBasics {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  links: string[];
}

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

export interface RubricItem {
  criterion: RubricCriterion;
  score: number;
  max: number;
  comment: string;
}

export type SuggestionField =
  | 'summary'
  | 'experience'
  | 'skills'
  | 'projects'
  | 'education'
  | 'formatting'
  | 'overall'
  | string;

export interface Suggestion {
  field: SuggestionField;
  message: string;
}

export interface ResumeScoreRequest {
  resume: ResumeSchema;
  targetRole: string;
  locale?: ResumeLocale;
}

export interface ResumeScoreResponse {
  score: number;
  rubric: RubricItem[];
  missingKeywords: string[];
  suggestions: Suggestion[];
}

export interface PlanTask {
  id: string;
  title: string;
  description: string;
  deliverable: string;
  estimateHours?: number | null;
  focusArea?: string | null;
  links?: Link[];
}

export interface Link {
  title: string;
  url: string;
}

export interface PlanRequest {
  resume: ResumeSchema;
  goal: string;
  timeBudgetPerWeek?: number | null;
}

export interface PlanResponse {
  plan30: PlanTask[];
  plan60: PlanTask[];
  plan90: PlanTask[];
  resources: Link[];
}

export type RewriteSection = 'summary' | 'experience' | 'project' | 'skills';

export interface RewriteRequest {
  section: RewriteSection;
  text: string;
  targetRole?: string;
  locale?: ResumeLocale;
}

export interface RewriteAlternative {
  id: string;
  label: string;
  text: string;
  rationale?: string;
}

export interface RewriteResponse {
  alternatives: RewriteAlternative[];
}

export interface LinkedInHeadline {
  text: string;
}

export interface LinkedInAbout {
  text: string;
}

export interface LinkedInExperienceItem {
  title: string;
  company: string;
  location: string;
  startDate?: string | null;
  endDate?: string | null;
  description: string;
}

export interface LinkedInProfile {
  headlineEn: LinkedInHeadline;
  headlineVi: LinkedInHeadline;
  aboutEn: LinkedInAbout;
  aboutVi: LinkedInAbout;
  experienceEn: LinkedInExperienceItem[];
  experienceVi: LinkedInExperienceItem[];
  skillsEn: string[];
  skillsVi: string[];
}

export interface LinkedInProfileRequest {
  resume: ResumeSchema;
  targetRole?: string;
  locale?: ResumeLocale;
}

export interface LinkedInProfileResponse {
  profile: LinkedInProfile;
}
