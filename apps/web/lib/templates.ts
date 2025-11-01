import { CleanTemplate, CompactTemplate, ModernTemplate } from '@/components/templates';
import {
  TemplateKey,
  TemplateMeta,
  TemplateRenderer
} from '@/components/templates/types';

export const templatesMeta: TemplateMeta[] = [
  {
    id: 'clean',
    name: 'Clean Professional',
    description: 'Focus on clarity with generous spacing and clean typography.',
    accentColor: '#2563EB'
  },
  {
    id: 'modern',
    name: 'Modern Split',
    description: 'Two-column layout with bold header and strong accents.',
    accentColor: '#0F172A'
  },
  {
    id: 'compact',
    name: 'Compact Impact',
    description: 'Dense layout optimized for concise storytelling.',
    accentColor: '#111827'
  }
];

export const templateRegistry: Record<TemplateKey, TemplateRenderer> = {
  clean: CleanTemplate,
  modern: ModernTemplate,
  compact: CompactTemplate
};
