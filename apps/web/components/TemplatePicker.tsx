"use client";

import { useEffect, useMemo, useState } from 'react';
import { Button, Card, TemplatePreview } from '@future-creator/ui';
import { TemplatePreviewFrame } from '@/components/pdf/TemplatePreviewFrame';
import { templateRegistry, templatesMeta, TemplateKey } from '@/lib/templates';
import { fetchTemplates } from '@/lib/api';
import { useResumeStore } from '@/lib/resume';
import { useExportResume } from '@/hooks/useExportResume';

export default function TemplatePicker() {
  const { resume, selectedTemplate, setSelectedTemplate, resumeLocale, setLocale, paperSize, setPaperSize } =
    useResumeStore((state) => ({
      resume: state.resume,
      selectedTemplate: state.selectedTemplate,
      setSelectedTemplate: state.setSelectedTemplate,
      resumeLocale: state.resume.locale ?? 'en',
      setLocale: state.setLocale,
      paperSize: state.paperSize,
      setPaperSize: state.setPaperSize
    }));
  const [templates, setTemplates] = useState(templatesMeta);
  const [templatesError, setTemplatesError] = useState<string | null>(null);
  const { status, downloadUrl, error, exportResume } = useExportResume();

  useEffect(() => {
    fetchTemplates()
      .then((data) => {
        setTemplates(data);
        setTemplatesError(null);
      })
      .catch((err) => {
        setTemplatesError(err instanceof Error ? err.message : 'Unable to load templates');
      });
  }, []);

  const TemplateDocument = templateRegistry[selectedTemplate as TemplateKey];
  const previewDocument = useMemo(() => {
    if (!TemplateDocument) return null;
    return <TemplateDocument resume={resume} />;
  }, [TemplateDocument, resume]);

  const handleExport = () =>
    exportResume({
      resume,
      template: selectedTemplate,
      paper: paperSize,
      locale: resumeLocale
    });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr,1.1fr]">
      <Card className="flex flex-col gap-5">
        <div>
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Choose a template</h2>
          <p className="text-sm text-gray-500 dark:text-slate-300">Preview instantly and export a production-ready PDF.</p>
        </div>
        {templatesError ? (
          <p className="text-sm text-red-600">{templatesError}</p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          {templates.map((template) => (
            <button
              key={template.id}
              className={`rounded-xl border px-4 py-2 text-sm transition ${
                selectedTemplate === template.id
                  ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/20 dark:text-blue-100'
                  : 'border-gray-200 text-gray-700 hover:border-blue-200 dark:border-slate-700 dark:text-slate-300'
              }`}
              onClick={() => setSelectedTemplate(template.id)}
              type="button"
            >
              {template.name}
            </button>
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="grid gap-2">
            <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Locale</label>
            <div className="flex gap-2">
              {['en', 'vi'].map((locale) => (
                <button
                  key={locale}
                  type="button"
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm transition ${
                    resumeLocale === locale
                      ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/20 dark:text-blue-100'
                      : 'border-gray-200 text-gray-700 hover:border-blue-200 dark:border-slate-700 dark:bg-transparent dark:text-slate-300'
                  }`}
                  onClick={() => setLocale(locale as 'en' | 'vi')}
                >
                  {locale.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-2">
            <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Paper size</label>
            <div className="flex gap-2">
              {(['A4', 'Letter'] as const).map((size) => (
                <button
                  key={size}
                  type="button"
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm transition ${
                    paperSize === size
                      ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/20 dark:text-blue-100'
                      : 'border-gray-200 text-gray-700 hover:border-blue-200 dark:border-slate-700 dark:bg-transparent dark:text-slate-300'
                  }`}
                  onClick={() => setPaperSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Button onClick={handleExport} disabled={status === 'loading'}>
            {status === 'loading' ? 'Exporting…' : 'Export PDF'}
          </Button>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          {downloadUrl ? (
            <a
              className="text-sm font-medium text-blue-600"
              href={downloadUrl}
              target="_blank"
              rel="noreferrer"
            >
              Download latest export
            </a>
          ) : null}
        </div>
      </Card>
      <TemplatePreview className="row-span-1">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="rounded-full border border-slate-200/80 bg-white/90 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-slate-500 shadow dark:border-blue-500/50 dark:bg-blue-500/25 dark:text-blue-50 dark:shadow-[0_15px_45px_rgba(59,130,246,0.4)]">
            Live preview
          </div>
        </div>
        <div className="rounded-[32px] border border-slate-200 bg-gradient-to-b from-white via-slate-50 to-slate-100 p-5 shadow-[0_30px_80px_rgba(15,23,42,0.2)] dark:border-slate-600 dark:bg-gradient-to-b dark:from-slate-900/80 dark:via-slate-900/60 dark:to-slate-900/80 dark:shadow-[0_30px_80px_rgba(2,6,23,0.7)]">
          <div className="rounded-[28px] border border-slate-300 bg-white/95 p-4 shadow-inner dark:border-slate-700 dark:bg-slate-950/80">
            {previewDocument ? (
              <TemplatePreviewFrame document={previewDocument} />
            ) : (
              <div className="flex h-[640px] flex-col items-center justify-center gap-3 text-sm text-slate-500 dark:text-slate-300">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600 dark:bg-blue-500/20 dark:text-blue-100">No preview yet</span>
                <p className="text-center text-base text-slate-600 dark:text-slate-200">Your CV preview will appear here once you add content.</p>
              </div>
            )}
          </div>
        </div>
      </TemplatePreview>
    </div>
  );
}
