export type Locale = 'en' | 'vi';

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
  start?: string | null; // YYYY-MM
  end?: string | null; // YYYY-MM | null for present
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
  start?: string | null; // YYYY
  end?: string | null; // YYYY
}

export interface ResumeSchema {
  basics: ResumeBasics;
  summary: string;
  experience: ResumeExperienceItem[];
  projects: ResumeProjectItem[];
  education: ResumeEducationItem[];
  skills: string[];
  locale: Locale;
}

export interface TemplateMeta {
  id: string;
  name: string;
  description: string;
  supportedLocales: Locale[];
  defaultPaper: 'A4' | 'Letter';
  accentColor?: string;
  previewUrl?: string;
}

export interface TemplatesResponse {
  templates: TemplateMeta[];
}

export interface ExportPdfRequest {
  resume: ResumeSchema;
  templateId: string;
  paper?: 'A4' | 'Letter';
  locale?: Locale;
}

export interface ExportPdfResponse {
  downloadUrl: string;
  templateId: string;
  paper: 'A4' | 'Letter';
  expiresIn: number;
}

export type {
  Link,
  PlanTask,
  PlanRequest,
  PlanResponse,
  RewriteSection,
  RewriteRequest,
  RewriteAlternative,
  RewriteResponse,
  LinkedInHeadline,
  LinkedInAbout,
  LinkedInExperienceItem,
  LinkedInProfile,
  LinkedInProfileRequest,
  LinkedInProfileResponse,
} from '../resume';
