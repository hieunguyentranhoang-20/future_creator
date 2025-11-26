'use client';

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Button, Card } from '@future-creator/ui';
import {
  ResumeBasics,
  ResumeData,
  useResumeStore
} from '@/lib/resume';
import {
  uploadLinkedInExport,
  uploadResumeFile
} from '@/lib/api';

type UploadStatus = 'idle' | 'loading' | 'success' | 'error';

export default function ImportPage() {
  const { resume, setBasics, hydrate, setSkills, setSummary } = useResumeStore((state) => ({
    resume: state.resume,
    setBasics: state.setBasics,
    hydrate: state.hydrate,
    setSkills: state.setSkills,
    setSummary: state.setSummary
  }));

  const [form, setForm] = useState<ResumeBasics>(resume.basics);
  const [summary, setSummaryInput] = useState(resume.summary);
  const [skills, setSkillsInput] = useState(resume.skills.join(', '));
  const [rawText, setRawText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [linkedinStatus, setLinkedinStatus] = useState<UploadStatus>('idle');
  const [resumeStatus, setResumeStatus] = useState<UploadStatus>('idle');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const linkedinInputRef = useRef<HTMLInputElement | null>(null);
  const resumeInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setForm(resume.basics);
    setSummaryInput(resume.summary);
    setSkillsInput(resume.skills.join(', '));
  }, [resume.basics, resume.summary, resume.skills]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setBasics(form);
    setSummary(summary);
    setSkills(
      skills
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean)
    );
    setSuccessMessage('Basics saved to your workspace.');
  };

  const handleSampleImport = async () => {
    try {
      setIsImporting(true);
      const response = await fetch('/api/import/sample');
      if (!response.ok) {
        throw new Error('Unable to load sample resume');
      }
      const data = await response.json();
      hydrate(data.resume);
      setSuccessMessage('Sample resume loaded. Jump into Improve to keep editing.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed');
    } finally {
      setIsImporting(false);
    }
  };

  const handleFileUpload = async (
    event: ChangeEvent<HTMLInputElement>,
    uploader: (file: File) => Promise<{ resume: ResumeData }>,
    setStatus: (status: UploadStatus) => void
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setStatus('loading');
    try {
      const payload = await uploader(file);
      hydrate(payload.resume);
      setStatus('success');
      setSuccessMessage('Resume imported successfully.');
    } catch (err) {
      setStatus('error');
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      event.target.value = '';
    }
  };

  const handleParseRaw = async () => {
    if (!rawText.trim()) {
      setError('Paste some resume text to parse.');
      return;
    }

    try {
      setIsParsing(true);
      setError(null);
      const response = await fetch('/api/import/text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ text: rawText })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message ?? 'Parsing failed');
      }

      const data = await response.json();
      hydrate(data.resume);
      setRawText('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Parsing failed');
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <main className="bg-slate-50 py-12 text-slate-900 dark:bg-slate-950 dark:text-slate-50">
      <div className="container">
        <div className="mx-auto max-w-6xl space-y-8 rounded-[36px] border border-slate-200 bg-white/95 px-8 py-10 shadow-2xl shadow-slate-200/70 dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-slate-900/50">
      <header className="flex flex-col gap-3">
        <Link href="/" className="text-sm font-semibold text-blue-600">
          ← Home
        </Link>
        <div className="space-y-3">
          <span className="badge w-fit bg-white/70 text-blue-600 dark:bg-slate-900/70">Step 1 · Import</span>
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-white md:text-4xl">
            Bring every source into the canonical resume state.
          </h1>
          <p className="max-w-3xl text-base text-slate-600 dark:text-slate-300">
            Upload a LinkedIn export, drop an existing PDF/DOCX, paste raw text, or edit the basics by hand. Each action hydrates the shared state for the Improve and Export steps.
          </p>
        </div>
      </header>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {uploadError ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {uploadError}
        </div>
      ) : null}

      {successMessage ? (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          {successMessage}
        </div>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-[1.3fr,0.7fr]">
        <Card className="flex flex-col gap-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Manual basics</h2>
            <Link href="/improve" className="text-sm font-medium text-blue-600">
              Continue →
            </Link>
          </div>
          <form className="grid gap-4" onSubmit={handleSubmit}>
            <div className="grid gap-2">
              <label htmlFor="name" className="label">
                Full name
              </label>
              <input
                id="name"
                name="name"
                className="input"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="title" className="label">
                Title / Headline
              </label>
              <input
                id="title"
                name="title"
                className="input"
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-2 sm:gap-4">
              <div className="grid gap-2">
                <label htmlFor="email" className="label">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  className="input"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <label htmlFor="phone" className="label">
                  Phone
                </label>
                <input
                  id="phone"
                  name="phone"
                  className="input"
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <label htmlFor="location" className="label">
                Location
              </label>
              <input
                id="location"
                name="location"
                className="input"
                value={form.location}
                onChange={(event) => setForm({ ...form, location: event.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="summary" className="label">
                Summary
              </label>
              <textarea
                id="summary"
                name="summary"
                rows={4}
                className="input"
                value={summary}
                onChange={(event) => setSummaryInput(event.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="skills" className="label">
                Skills (comma separated)
              </label>
              <input
                id="skills"
                name="skills"
                className="input"
                value={skills}
                onChange={(event) => setSkillsInput(event.target.value)}
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit">Save basics</Button>
              <span className="text-sm text-slate-500">Auto-saves into the shared state.</span>
            </div>
          </form>
        </Card>

        <div className="flex flex-col gap-5">
          <Card className="flex flex-col gap-3 border-blue-50 bg-white dark:border-slate-800/70 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
              <span role="img" aria-hidden>
                📤
              </span>
              LinkedIn export
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Upload the data export (.zip or .json) you receive from LinkedIn. We only parse it client-side.
            </p>
            <input
              ref={linkedinInputRef}
              type="file"
              accept=".zip,.json"
              className="hidden"
              onChange={(event) =>
                handleFileUpload(event, uploadLinkedInExport, setLinkedinStatus)
              }
            />
            <Button
              onClick={() => linkedinInputRef.current?.click()}
              disabled={linkedinStatus === 'loading'}
            >
              {linkedinStatus === 'loading' ? 'Uploading…' : 'Upload LinkedIn export'}
            </Button>
            {linkedinStatus === 'success' ? (
              <p className="text-sm text-green-600">LinkedIn data imported.</p>
            ) : null}
          </Card>

          <Card className="flex flex-col gap-3 border-purple-50 bg-white dark:border-slate-800/70 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-sm font-semibold text-purple-600">
              <span role="img" aria-hidden>
                📄
              </span>
              Existing resume
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Drop a PDF or DOCX file. We’ll extract the content and map it into the canonical schema.
            </p>
            <input
              ref={resumeInputRef}
              type="file"
              accept=".pdf,.doc,.docx"
              className="hidden"
              onChange={(event) => handleFileUpload(event, uploadResumeFile, setResumeStatus)}
            />
            <Button
              variant="secondary"
              onClick={() => resumeInputRef.current?.click()}
              disabled={resumeStatus === 'loading'}
            >
              {resumeStatus === 'loading' ? 'Importing…' : 'Upload resume file'}
            </Button>
            {resumeStatus === 'success' ? (
              <p className="text-sm text-green-600">Resume parsed successfully.</p>
            ) : null}
          </Card>

          <Card className="flex flex-col gap-4 border-emerald-50 bg-white dark:border-slate-800/70 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600">
              <span role="img" aria-hidden>
                ⚡️
              </span>
              Fast start
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Load a trusted sample resume or paste your raw text. We’ll parse it into the shared editor state ready for polish.
            </p>
            <Button onClick={handleSampleImport} disabled={isImporting}>
              {isImporting ? 'Loading sample…' : 'Load sample resume'}
            </Button>
            <div className="grid gap-2">
              <label htmlFor="raw" className="label">
                Paste resume text
              </label>
              <textarea
                id="raw"
                rows={6}
                placeholder="Paste any resume content here and we will transform it into structured data."
                className="input"
                value={rawText}
                onChange={(event) => setRawText(event.target.value)}
              />
            </div>
            <Button onClick={handleParseRaw} disabled={isParsing} variant="secondary">
              {isParsing ? 'Parsing…' : 'Parse & replace'}
            </Button>
          </Card>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 text-sm text-slate-600 dark:text-slate-300">
        <div>Need help importing? See the runbook or drop us a note.</div>
        <Link href="/improve">
          <Button>Next · Improve</Button>
        </Link>
      </footer>
        </div>
      </div>
    </main>
  );
}
