"use client";

import { useState } from 'react';
import { Button, Card } from '@future-creator/ui';
import { getPlan } from '@/lib/api';
import { sanitizeResume, useResumeStore } from '@/lib/resume';

export function PlannerCard() {
  const { resume, targetRole } = useResumeStore((state) => ({
    resume: state.resume,
    targetRole: state.targetRole
  }));
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<Awaited<ReturnType<typeof getPlan>> | null>(null);

  const loadPlan = async () => {
    setStatus('loading');
    setError(null);
    try {
      const response = await getPlan({
        resume: sanitizeResume(resume),
        goal: targetRole || 'Generalist'
      });
      setPlan(response);
      setStatus('success');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Unable to generate plan.');
    }
  };

  const renderColumn = (title: string, tasks: any[]) => (
    <div className="rounded-2xl border border-slate-200 bg-white/90 p-4 dark:border-slate-800 dark:bg-slate-900/70">
      <p className="text-sm font-semibold text-slate-900 dark:text-white">{title}</p>
      <div className="mt-3 flex flex-col gap-3">
        {tasks.length ? (
          tasks.map((task) => (
            <label key={task.id || task.title} className="flex cursor-pointer gap-3 rounded-xl border border-slate-200/60 bg-white/70 p-3 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200">
              <input type="checkbox" className="mt-1" />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">{task.title}</p>
                <p>{task.description}</p>
                {task.deliverable ? (
                  <p className="text-xs text-slate-500 dark:text-slate-300">Deliverable: {task.deliverable}</p>
                ) : null}
              </div>
            </label>
          ))
        ) : (
          <p className="text-xs text-slate-500">Tasks will appear here once generated.</p>
        )}
      </div>
    </div>
  );

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-blue-600">Career plan</p>
          <h2 className="text-lg font-semibold">30 · 60 · 90 days</h2>
        </div>
        <Button onClick={loadPlan} disabled={status === 'loading'}>
          {status === 'loading' ? 'Generating…' : plan ? 'Regenerate' : 'Generate plan'}
        </Button>
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {plan ? (
        <div className="grid gap-4 md:grid-cols-3">
          {renderColumn('Day 0–30', plan.plan30)}
          {renderColumn('Day 31–60', plan.plan60)}
          {renderColumn('Day 61–90', plan.plan90)}
        </div>
      ) : (
        <p className="text-sm text-slate-500 dark:text-slate-300">Generate a plan to get month-by-month actions aligned with your goal.</p>
      )}
    </Card>
  );
}
