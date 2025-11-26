"use client";

import { useState } from 'react';
import { useResumeStore } from '@/lib/resume';

export default function ResumeForm() {
  const { resume, targetRole, setBasics, setSummary, setSkills, setTargetRole } = useResumeStore((state) => ({
    resume: state.resume,
    targetRole: state.targetRole,
    setBasics: state.setBasics,
    setSummary: state.setSummary,
    setSkills: state.setSkills,
    setTargetRole: state.setTargetRole
  }));
  const [skillsInput, setSkillsInput] = useState(resume.skills.join(', '));

  return (
    <div className="card grid gap-4">
      <div>
        <label className="label">Full name</label>
        <input
          className="input"
          value={resume.basics.name}
          onChange={(event) => setBasics({ ...resume.basics, name: event.target.value })}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label className="label">Title</label>
          <input
            className="input"
            value={resume.basics.title}
            onChange={(event) => setBasics({ ...resume.basics, title: event.target.value })}
          />
        </div>
        <div>
          <label className="label">Email</label>
          <input
            className="input"
            value={resume.basics.email}
            onChange={(event) => setBasics({ ...resume.basics, email: event.target.value })}
          />
        </div>
        <div>
          <label className="label">Phone</label>
          <input
            className="input"
            value={resume.basics.phone}
            onChange={(event) => setBasics({ ...resume.basics, phone: event.target.value })}
          />
        </div>
      </div>
      <div>
        <label className="label">Summary</label>
        <textarea className="input h-28" value={resume.summary} onChange={(event) => setSummary(event.target.value)} />
      </div>
      <div>
        <label className="label">Skills (comma-separated)</label>
        <input
          className="input"
          value={skillsInput}
          onChange={(event) => {
            setSkillsInput(event.target.value);
            setSkills(
              event.target.value
                .split(',')
                .map((skill) => skill.trim())
                .filter(Boolean)
            );
          }}
        />
      </div>
      <div>
        <label className="label">Target role / goal</label>
        <input className="input" value={targetRole} onChange={(event) => setTargetRole(event.target.value)} />
      </div>
    </div>
  );
}
