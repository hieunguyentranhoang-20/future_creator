'use client';

import { useState } from 'react';
import { exportResumePdf } from '@/lib/api';
import { PaperSize, ResumeData, sanitizeResume } from '@/lib/resume';
import type { TemplateKey } from '@/lib/templates';

interface ExportResult {
  status: 'idle' | 'loading' | 'success' | 'error';
  downloadUrl: string | null;
  error: string | null;
  exportResume: (options: {
    resume: ResumeData;
    template: TemplateKey;
    paper: PaperSize;
    locale: string;
  }) => Promise<void>;
}

export const useExportResume = (): ExportResult => {
  const [status, setStatus] = useState<ExportResult['status']>('idle');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const exportResume = async ({ resume, template, paper, locale }: Parameters<ExportResult['exportResume']>[0]) => {
    try {
      setStatus('loading');
      setDownloadUrl(null);
      setError(null);

      const payload = await exportResumePdf({
        resume: sanitizeResume(resume),
        templateId: template,
        paper,
        locale: locale as 'en' | 'vi'
      });

      setDownloadUrl(payload.downloadUrl);
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Failed to export PDF');
    }
  };

  return { status, downloadUrl, error, exportResume };
};
