'use client';

import { useState } from 'react';
import { ResumeData } from '@/lib/resume';
import { TemplateKey } from '@/components/templates/types';

interface ExportResult {
  status: 'idle' | 'loading' | 'success' | 'error';
  downloadUrl: string | null;
  error: string | null;
  exportResume: (resume: ResumeData, template: TemplateKey) => Promise<void>;
}

export const useExportResume = (): ExportResult => {
  const [status, setStatus] = useState<ExportResult['status']>('idle');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const exportResume = async (resume: ResumeData, template: TemplateKey) => {
    try {
      setStatus('loading');
      setDownloadUrl(null);
      setError(null);

      const response = await fetch('/api/export/pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ resume, template })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message ?? 'Failed to export PDF');
      }

      const data = await response.json();
      setDownloadUrl(data.downloadUrl);
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Failed to export PDF');
    }
  };

  return { status, downloadUrl, error, exportResume };
};
