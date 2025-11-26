'use client';

import { DragEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { Button, Card } from '@future-creator/ui';
import { useResumeStore } from '@/lib/resume';
import ScoreCard from '@/components/ScoreCard';
import { rewriteSection } from '@/lib/api';
import { RewriteSuggestionsDialog } from '@/components/RewriteSuggestionsDialog';
import type { RewriteAlternative } from '@future-creator/types/resume';

export default function ImprovePage() {
  const {
    resume,
    targetRole,
    setSummary,
    setSkills,
    setTargetRole,
    addExperience,
    updateExperience,
    removeExperience,
    reorderExperience,
    updateExperienceBullet,
    addExperienceBullet,
    removeExperienceBullet,
    addProject,
    updateProject,
    removeProject,
    addEducation,
    updateEducation,
    removeEducation,
    setSummaryAndGoal
  } = useResumeStore((state) => ({
    resume: state.resume,
    targetRole: state.targetRole,
    setSummary: state.setSummary,
    setSkills: state.setSkills,
    setTargetRole: state.setTargetRole,
    addExperience: state.addExperience,
    updateExperience: state.updateExperience,
    removeExperience: state.removeExperience,
    reorderExperience: state.reorderExperience,
    updateExperienceBullet: state.updateExperienceBullet,
    addExperienceBullet: state.addExperienceBullet,
    removeExperienceBullet: state.removeExperienceBullet,
    addProject: state.addProject,
    updateProject: state.updateProject,
    removeProject: state.removeProject,
    addEducation: state.addEducation,
    updateEducation: state.updateEducation,
    removeEducation: state.removeEducation,
    setSummaryAndGoal: state.setSummaryAndGoal
  }));

  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [skillsInput, setSkillsInput] = useState(resume.skills.join(', '));
  const [rewriteOpen, setRewriteOpen] = useState(false);
  const [rewriteLoading, setRewriteLoading] = useState(false);
  const [rewriteError, setRewriteError] = useState<string | null>(null);
  const [rewriteSuggestions, setRewriteSuggestions] = useState<RewriteAlternative[]>([]);

  useEffect(() => {
    setSkillsInput(resume.skills.join(', '));
  }, [resume.skills]);

  const handleSkillsCommit = () => {
    setSkills(
      skillsInput
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean)
    );
  };

  const handleSummarySuggestions = async () => {
    if (!resume.summary.trim()) return;
    setRewriteOpen(true);
    setRewriteLoading(true);
    setRewriteError(null);
    try {
      const response = await rewriteSection({
        section: 'summary',
        text: resume.summary,
        targetRole,
        locale: resume.locale ?? 'en'
      });
      setRewriteSuggestions(response.alternatives ?? []);
    } catch (error) {
      setRewriteError(error instanceof Error ? error.message : 'Unable to fetch suggestions.');
      setRewriteSuggestions([]);
    } finally {
      setRewriteLoading(false);
    }
  };

  const handleDragStart = (index: number) => () => setDraggingIndex(index);
  const handleDragOver = (event: DragEvent<HTMLDivElement>) => event.preventDefault();
  const handleDrop = (targetIndex: number) => (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (draggingIndex === null || draggingIndex === targetIndex) return;
    reorderExperience(draggingIndex, targetIndex);
    setDraggingIndex(null);
  };

  return (
    <main className="bg-slate-50 py-12 text-slate-900 dark:bg-slate-950 dark:text-slate-50">
      <div className="container">
        <div className="mx-auto max-w-6xl space-y-8 rounded-[36px] border border-slate-200 bg-white/95 px-8 py-10 shadow-2xl shadow-slate-200/70 dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-slate-900/50">
      <header className="flex flex-col gap-3">
        <Link href="/import" className="text-sm font-semibold text-blue-600">
          ← Back to import
        </Link>
        <div className="space-y-3">
          <span className="badge w-fit bg-white/70 text-blue-600 dark:bg-slate-900/70">Step 2 · Improve</span>
          <h1 className="text-3xl font-semibold text-slate-900 dark:text-white md:text-4xl">Polish the story recruiters will skim first.</h1>
          <p className="max-w-3xl text-base text-slate-600 dark:text-slate-300">
            Refine each section, reorder experiences, capture quantified wins, and run AI scoring to stay aligned with your target role.
          </p>
        </div>
      </header>

      <section className="grid gap-6 lg:grid-cols-[3fr,2fr]">
        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-4">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Summary & goals</h2>
            <div className="grid gap-3">
              <div className="grid gap-2">
                <div className="flex items-center justify-between">
                  <label className="label mb-0">Summary</label>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={handleSummarySuggestions}
                    disabled={!resume.summary.trim() || rewriteLoading}
                  >
                    {rewriteLoading ? 'Fetching…' : 'Get AI suggestions'}
                  </Button>
                </div>
                <textarea
                  className="input"
                  rows={4}
                  value={resume.summary}
                  onChange={(event) => setSummary(event.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <label className="label">Target role / goal</label>
                <input
                  className="input"
                  value={targetRole}
                  onChange={(event) => setTargetRole(event.target.value)}
                  placeholder="e.g., Senior Product Designer"
                />
              </div>
              <div className="grid gap-2">
                <label className="label">Skills</label>
                <input
                  className="input"
                  value={skillsInput}
                  onChange={(event) => setSkillsInput(event.target.value)}
                  onBlur={handleSkillsCommit}
                  placeholder="Comma separated list"
                />
                <p className="text-xs text-gray-500">Hit enter or blur to save.</p>
              </div>
            </div>
          </Card>

          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Experience</h2>
            <Button onClick={addExperience} variant="secondary">
              Add experience
            </Button>
          </div>
          <div className="flex flex-col gap-4">
            {resume.experience.length === 0 ? (
              <Card className="text-sm text-slate-600 dark:text-slate-300">Add your first role to unlock AI insights.</Card>
            ) : null}
            {resume.experience.map((exp, index) => (
              <Card
                key={`exp-${index}`}
                draggable
                onDragStart={handleDragStart(index)}
                onDragOver={handleDragOver}
                onDrop={handleDrop(index)}
                className="flex flex-col gap-4 border-dashed"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="grid gap-2 md:grid-cols-2 md:gap-4">
                    <input
                      className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                      value={exp.role}
                      onChange={(event) => updateExperience(index, { role: event.target.value })}
                      placeholder="Role"
                    />
                    <input
                      className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                      value={exp.company}
                      onChange={(event) => updateExperience(index, { company: event.target.value })}
                      placeholder="Company"
                    />
                    <input
                      className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                      value={exp.start ?? ''}
                      onChange={(event) => updateExperience(index, { start: event.target.value })}
                      placeholder="Start (YYYY-MM)"
                    />
                    <input
                      className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                      value={exp.end ?? ''}
                      onChange={(event) => updateExperience(index, { end: event.target.value })}
                      placeholder="End (YYYY-MM or Present)"
                    />
                  </div>
                  <div className="flex items-center gap-3 text-xs uppercase tracking-wide text-slate-400">
                    Drag • ⋮⋮
                    <Button variant="ghost" onClick={() => removeExperience(index)}>
                      Remove
                    </Button>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  {exp.bullets.map((bullet, bulletIndex) => (
                    <div key={`exp-${index}-bullet-${bulletIndex}`} className="flex items-start gap-3">
                      <textarea
                        className="min-h-[80px] flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                        value={bullet}
                        onChange={(event) =>
                          updateExperienceBullet(index, bulletIndex, event.target.value)
                        }
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => removeExperienceBullet(index, bulletIndex)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))}
                  <div>
                    <Button type="button" variant="secondary" onClick={() => addExperienceBullet(index)}>
                      Add bullet
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Projects</h2>
            <Button onClick={addProject} variant="secondary">
              Add project
            </Button>
          </div>
          <div className="flex flex-col gap-4">
            {resume.projects.map((project, index) => (
              <Card key={`project-${index}`} className="flex flex-col gap-3">
                <div className="grid gap-2 md:grid-cols-2 md:gap-4">
                  <input
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                    value={project.name}
                    onChange={(event) => updateProject(index, { name: event.target.value })}
                    placeholder="Project name"
                  />
                  <input
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                    value={project.url}
                    onChange={(event) => updateProject(index, { url: event.target.value })}
                    placeholder="Link"
                  />
                </div>
                <textarea
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  rows={3}
                  value={project.impact}
                  onChange={(event) => updateProject(index, { impact: event.target.value })}
                  placeholder="Impact summary"
                />
                <div className="flex justify-between">
                  <Button variant="ghost" onClick={() => removeProject(index)}>
                    Remove project
                  </Button>
                </div>
              </Card>
            ))}
            {resume.projects.length === 0 ? (
              <Card className="text-sm text-gray-600">
                Highlight a flagship side project or internal win.
              </Card>
            ) : null}
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Education</h2>
            <Button onClick={addEducation} variant="secondary">
              Add education
            </Button>
          </div>
          <div className="flex flex-col gap-4">
            {resume.education.map((edu, index) => (
              <Card key={`edu-${index}`} className="grid gap-3 md:grid-cols-2 md:gap-4">
                <input
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  value={edu.school}
                  onChange={(event) => updateEducation(index, { school: event.target.value })}
                  placeholder="School"
                />
                <input
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  value={edu.degree}
                  onChange={(event) => updateEducation(index, { degree: event.target.value })}
                  placeholder="Degree"
                />
                <input
                  className="rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  value={edu.start ?? ''}
                  onChange={(event) => updateEducation(index, { start: event.target.value })}
                  placeholder="Start year"
                />
                <div className="flex items-center gap-3">
                  <input
                    className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm"
                    value={edu.end ?? ''}
                    onChange={(event) => updateEducation(index, { end: event.target.value })}
                    placeholder="End year"
                  />
                  <Button variant="ghost" onClick={() => removeEducation(index)}>
                    Remove
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <aside className="flex flex-col gap-4">
          <ScoreCard />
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
        <RewriteSuggestionsDialog
          open={rewriteOpen}
          currentText={resume.summary}
          alternatives={rewriteSuggestions}
          isLoading={rewriteLoading}
          error={rewriteError}
          onSelect={(text) => {
            setSummaryAndGoal({ summary: text });
            setRewriteOpen(false);
          }}
          onClose={() => setRewriteOpen(false)}
        />
        </div>
      </div>
    </main>
  );
}
