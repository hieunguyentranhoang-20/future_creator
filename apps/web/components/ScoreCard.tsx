"use client";

import { useState } from 'react';
import { Button, Card } from '@future-creator/ui';
import { scoreResume } from '@/lib/api';
import { sanitizeResume, useResumeStore } from '@/lib/resume';

export default function ScoreCard() {
  const { resume, targetRole, score, scoreStatus, scoreError, setScoreState } = useResumeStore((state) => ({
    resume: state.resume,
    targetRole: state.targetRole,
    score: state.score,
    scoreStatus: state.scoreStatus,
    scoreError: state.scoreError,
    setScoreState: state.setScoreState
  }));
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const runScore = async () => {
    setScoreState({ status: 'loading', error: null, score });
    try {
      const result = await scoreResume({
        resume: sanitizeResume(resume),
        targetRole: targetRole || 'Generalist',
        locale: resume.locale ?? 'en'
      });
      setScoreState({ status: 'success', score: result, error: null });
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to score resume.';
      setScoreState({ status: 'error', score, error: message });
    }
  };

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Resume score</h2>
          <p className="text-sm text-gray-500">Request an updated rubric anytime.</p>
        </div>
        <Button onClick={runScore} disabled={scoreStatus === 'loading'}>
          {scoreStatus === 'loading' ? 'Scoring…' : 'Get score'}
        </Button>
      </div>
      {scoreError ? <p className="text-sm text-red-600">{scoreError}</p> : null}
      {score ? (
        <div className="flex flex-col gap-4">
          <div>
            <div className="text-5xl font-semibold text-blue-600">{score.score}/100</div>
            {lastUpdated ? (
              <p className="text-xs text-gray-500">Last updated {lastUpdated}</p>
            ) : null}
          </div>
          <div className="grid gap-3">
            <div>
              <p className="text-sm font-semibold text-gray-700">Suggestions</p>
              <ul className="ml-1 flex flex-col gap-2 text-sm text-gray-600">
                {score.suggestions.length ? (
                  score.suggestions.map((suggestion, index) => (
                    <li key={`${suggestion.field}-${index}`} className="flex items-start gap-2">
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-blue-700">
                        {suggestion.field}
                      </span>
                      <span>{suggestion.message}</span>
                    </li>
                  ))
                ) : (
                  <li>No suggestions provided.</li>
                )}
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-700">Missing keywords</p>
              <div className="flex flex-wrap gap-2">
                {score.missingKeywords.length ? (
                  score.missingKeywords.map((keyword) => (
                    <span key={keyword} className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">
                      {keyword}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-gray-500">All critical keywords detected.</span>
                )}
              </div>
            </div>
          </div>
          <div className="grid gap-2">
            <p className="text-sm font-semibold text-gray-700">Rubric</p>
            <div className="grid gap-2">
              {score.rubric.map((item) => (
                <div key={item.criterion} className="rounded-lg border border-gray-200 p-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium capitalize">{item.criterion}</span>
                    <span>{item.score}/{item.max}</span>
                  </div>
                  <p className="text-gray-600">{item.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-500">Run the scorer to see rubric-based suggestions.</p>
      )}
    </Card>
  );
}
