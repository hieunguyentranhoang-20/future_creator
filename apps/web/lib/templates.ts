import type { TemplateMeta } from '@future-creator/types';
import {
  TemplateRenderer,
  TemplateId,
  templateMeta,
  templateRenderers
} from '@future-creator/ui';

export type TemplateKey = TemplateId;

export const templatesMeta: TemplateMeta[] = templateMeta;

export const templateRegistry: Record<TemplateKey, TemplateRenderer> = templateRenderers;
