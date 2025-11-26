import registry from '../../../../templates/registry.json' assert { type: 'json' };
import type { TemplateMeta } from '@future-creator/types';
import { CleanTemplate } from './clean';
import type { TemplateId, TemplateRenderer } from './types';

export const templateMeta: TemplateMeta[] = registry;

export const templateRenderers: Record<TemplateId, TemplateRenderer> = {
  clean: CleanTemplate
};

export const getTemplateMeta = (id: TemplateId) =>
  templateMeta.find((item) => item.id === id);

export const getTemplateRenderer = (id: TemplateId) => templateRenderers[id];
