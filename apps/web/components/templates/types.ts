import { ReactElement } from 'react';
import { ResumeData } from '@/lib/resume';

export type TemplateKey = 'clean' | 'modern' | 'compact';

export interface TemplateDocumentProps {
  resume: ResumeData;
}

export type TemplateRenderer = (props: TemplateDocumentProps) => ReactElement;

export interface TemplateMeta {
  id: TemplateKey;
  name: string;
  description: string;
  accentColor: string;
}
