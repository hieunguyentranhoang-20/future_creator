'use client';

import { Button, Card } from '@future-creator/ui';
import type { RewriteAlternative } from '@future-creator/types/resume';

interface RewriteSuggestionsDialogProps {
  open: boolean;
  currentText: string;
  alternatives: RewriteAlternative[];
  isLoading?: boolean;
  error?: string | null;
  onSelect: (text: string) => void;
  onClose: () => void;
}

export function RewriteSuggestionsDialog({
  open,
  currentText,
  alternatives,
  isLoading,
  error,
  onSelect,
  onClose
}: RewriteSuggestionsDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="grid w-full max-w-4xl gap-6 rounded-3xl border border-slate-200 bg-white/95 p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">AI rewrite suggestions</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Compare options and drop in the one that feels closest to your voice.
            </p>
          </div>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>

        {isLoading ? (
          <div className="flex h-40 items-center justify-center text-sm text-slate-500 dark:text-slate-300">
            Generating suggestions…
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-400/50 dark:bg-red-500/10 dark:text-red-200">
            {error}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-300">Current text</p>
              <p className="mt-2 text-sm text-slate-700 dark:text-slate-100">
                {currentText || 'This section is currently empty.'}
              </p>
            </Card>
            <div className="space-y-3">
              {alternatives.map((alt) => (
                <Card key={alt.id} className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex flex-col">
                      {alt.label ? (
                        <span className="text-xs font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-300">
                          {alt.label}
                        </span>
                      ) : null}
                      {alt.rationale ? (
                        <span className="text-xs text-slate-500 dark:text-slate-300">{alt.rationale}</span>
                      ) : null}
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => onSelect(alt.text)}>
                      Use this
                    </Button>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-200 whitespace-pre-line">{alt.text}</p>
                </Card>
              ))}
              {alternatives.length === 0 ? (
                <Card className="text-sm text-slate-500 dark:text-slate-300">
                  No suggestions available right now. Try again later.
                </Card>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
