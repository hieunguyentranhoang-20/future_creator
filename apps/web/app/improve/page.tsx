'use client';

import { DragEvent, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Button, Card } from '@future-creator/ui';
import { useResumeStore } from '@/lib/store/resume-store';

export default function ImprovePage() {
  const {
    resume,
    updateExperience,
    updateExperienceBullet,
    addExperienceBullet,
    removeExperienceBullet,
    reorderExperience,
    addExperience,
    score,
    setScore,
    isScoring,
    setIsScoring
  } = useResumeStore((state) => ({
    resume: state.resume,
    updateExperience: state.updateExperience,
    updateExperienceBullet: state.updateExperienceBullet,
    addExperienceBullet: state.addExperienceBullet,
    removeExperienceBullet: state.removeExperienceBullet,
    reorderExperience: state.reorderExperience,
    addExperience: state.addExperience,
    score: state.score,
    setScore: state.setScore,
    isScoring: state.isScoring,
    setIsScoring: state.setIsScoring
  }));

  const [draggingId, setDraggingId] = useState<string | null>(null);

  const resumeSignature = useMemo(() => JSON.stringify(resume), [resume]);

  useEffect(() => {
    setIsScoring(true);
    const timeout = setTimeout(async () => {
      try {
        const response = await fetch('/api/resume/score', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: resumeSignature
        });
        if (!response.ok) {
          throw new Error('Failed to score resume');
        }
        const data = await response.json();
        setScore(data.score);
      } catch (error) {
        console.error(error);
      } finally {
        setIsScoring(false);
      }
    }, 400);

    return () => {
      clearTimeout(timeout);
      setIsScoring(false);
    };
  }, [resumeSignature, setScore, setIsScoring]);

  const handleDragStart = (id: string) => () => {
    setDraggingId(id);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleDrop = (targetId: string) => (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (draggingId && draggingId !== targetId) {
      reorderExperience(draggingId, targetId);
    }
    setDraggingId(null);
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-10 px-6 py-12">
      <header className="flex flex-col gap-2">
        <Link href="/import" className="text-sm font-medium text-blue-600">
          ← Back to import
        </Link>
        <div>
          <h1 className="text-3xl font-semibold">Step 2 · Improve your story</h1>
          <p className="mt-2 max-w-3xl text-sm text-gray-600">
            Drag to reorder sections, refine bullets inline, and watch score insights refresh as you iterate.
          </p>
        </div>
      </header>

      <section className="grid gap-6 md:grid-cols-[2fr,1fr]">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Experience</h2>
            <Button onClick={addExperience} variant="secondary">
              Add experience
            </Button>
          </div>
          <div className="flex flex-col gap-4">
            {resume.experience.map((exp) => (
              <Card
                key={exp.id}
                draggable
                onDragStart={handleDragStart(exp.id)}
                onDragOver={handleDragOver}
                onDrop={handleDrop(exp.id)}
                className="flex flex-col gap-4 border-dashed"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="grid gap-2 md:grid-cols-2 md:gap-4">
                    <input
                      className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                      value={exp.role}
                      onChange={(event) =>
                        updateExperience(exp.id, { role: event.target.value })
                      }
                      placeholder="Role"
                    />
                    <input
                      className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                      value={exp.company}
                      onChange={(event) =>
                        updateExperience(exp.id, { company: event.target.value })
                      }
                      placeholder="Company"
                    />
                    <input
                      className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                      value={exp.startDate}
                      onChange={(event) =>
                        updateExperience(exp.id, { startDate: event.target.value })
                      }
                      placeholder="Start"
                    />
                    <input
                      className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                      value={exp.endDate}
                      onChange={(event) =>
                        updateExperience(exp.id, { endDate: event.target.value })
                      }
                      placeholder="End"
                    />
                  </div>
                  <span className="text-xs uppercase tracking-wide text-gray-400">
                    Drag handle · ⋮⋮
                  </span>
                </div>
                <div className="flex flex-col gap-3">
                  {exp.bullets.map((bullet, index) => (
                    <div key={`${exp.id}-bullet-${index}`} className="flex items-start gap-3">
                      <textarea
                        className="min-h-[80px] flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm"
                        value={bullet}
                        onChange={(event) =>
                          updateExperienceBullet(exp.id, index, event.target.value)
                        }
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => removeExperienceBullet(exp.id, index)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                  <div>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => addExperienceBullet(exp.id)}
                    >
                      Add bullet
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
        <aside className="flex flex-col gap-4">
          <Card className="flex flex-col gap-4">
            <div>
              <h2 className="text-lg font-semibold">Score insights</h2>
              <p className="text-sm text-gray-500">
                Updated live as you edit. Use the highlights to focus your revisions.
              </p>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-semibold text-blue-600">
                {score?.overall ?? '—'}
              </span>
              <span className="text-sm uppercase tracking-wide text-gray-400">
                Overall
              </span>
            </div>
            {isScoring ? (
              <div className="text-sm text-gray-500">Crunching the latest updates…</div>
            ) : null}
            <div className="flex flex-col gap-3">
              {score?.highlights.map((highlight) => (
                <div key={highlight.focus} className="rounded-lg bg-gray-50 p-3">
                  <div className="text-sm font-semibold text-gray-800">
                    {highlight.focus}
                  </div>
                  <p className="mt-1 text-sm text-gray-600">{highlight.suggestion}</p>
                </div>
              ))}
            </div>
          </Card>
          <Card className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Next step</h2>
            <p className="text-sm text-gray-500">
              Ready to export? Pick your template and generate a PDF preview instantly.
            </p>
            <Link href="/export">
              <Button>Go to export</Button>
            </Link>
          </Card>
        </aside>
      </section>
    </main>
  );
}
