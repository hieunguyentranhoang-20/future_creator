import type {
  ExportPdfResponse,
  TemplateMeta,
  RewriteRequest,
  RewriteResponse,
  PlanRequest,
  PlanResponse,
  LinkedInProfileRequest,
  LinkedInProfileResponse
} from '@future-creator/types';
import type { ResumeData, ResumeLocale, ResumeScore } from '@/lib/resume';
import type { PaperSize } from '@/lib/resume';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? '';

const buildUrl = (path: string) => (API_BASE ? `${API_BASE}${path}` : path);

async function api<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(buildUrl(path), {
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init
  });

  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || 'Request failed');
  }

  return (await res.json()) as T;
}

const upload = async (path: string, file: File) => {
  const body = new FormData();
  body.append('file', file);
  const res = await fetch(buildUrl(path), {
    method: 'POST',
    body
  });

  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || 'Upload failed');
  }

  return res.json();
};

export const getHealth = () => api<{ ok: boolean }>('/health');

export const fetchTemplates = async (): Promise<TemplateMeta[]> => {
  const data = await api<{ templates: TemplateMeta[] }>('/api/templates');
  return data.templates;
};

export interface ScoreRequest {
  resume: ResumeData;
  targetRole: string;
  locale: ResumeLocale;
}

export const scoreResume = (payload: ScoreRequest): Promise<ResumeScore> =>
  api<ResumeScore>('/api/resume/score', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

export const exportResumePdf = async (payload: {
  resume: ResumeData;
  templateId: string;
  paper: PaperSize;
  locale: ResumeLocale;
}): Promise<ExportPdfResponse> => {
  return api<ExportPdfResponse>('/api/export/pdf', {
    method: 'POST',
    body: JSON.stringify({
      resume: payload.resume,
      templateId: payload.templateId,
      paper: payload.paper,
      locale: payload.locale
    })
  });
};

export const rewriteSection = (payload: RewriteRequest): Promise<RewriteResponse> =>
  api<RewriteResponse>('/api/resume/rewrite', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

export const getPlan = (payload: PlanRequest): Promise<PlanResponse> =>
  api<PlanResponse>('/api/advice/plan', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

export const formatLinkedInProfile = (payload: LinkedInProfileRequest): Promise<LinkedInProfileResponse> =>
  api<LinkedInProfileResponse>('/api/linkedin/format', {
    method: 'POST',
    body: JSON.stringify(payload)
  });

export const uploadLinkedInExport = (file: File) => upload('/api/import/linkedin-export', file);
export const uploadResumeFile = (file: File) => upload('/api/import/resume-file', file);
