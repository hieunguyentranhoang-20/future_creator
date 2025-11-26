import { ReactElement } from 'react';
import { ResumeSchema } from '@future-creator/types/resume';

export type TemplateKey = 'clean' | 'modern' | 'compact';

export interface TemplateDocumentProps {
  resume: ResumeSchema;
}

export type TemplateRenderer = (props: TemplateDocumentProps) => ReactElement;

export interface TemplateMeta {
  id: TemplateKey;
  name: string;
  description: string;
  accentColor: string;
}
