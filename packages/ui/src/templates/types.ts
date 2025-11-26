import { ReactElement } from 'react';
import type { ResumeSchema, TemplateMeta } from '@future-creator/types';

export type TemplateId = TemplateMeta['id'];

export interface TemplateRendererProps {
  resume: ResumeSchema;
  locale?: TemplateMeta['supportedLocales'][number];
  paper?: 'A4' | 'Letter';
}

export type TemplateRenderer = (props: TemplateRendererProps) => ReactElement;
