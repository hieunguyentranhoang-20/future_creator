"use client";
import { useResume } from "../store/resume";
import { useState } from "react";

export default function ResumeForm() {
  const { resume, setResume, goal, setGoal } = useResume();
  const [skills, setSkills] = useState<string>((resume.skills || []).join(", "));

  return (
    <div className="card grid gap-4">
      <div>
        <label className="label">Full name</label>
        <input className="input" value={resume.basics.name} onChange={e => setResume({ basics: { name: e.target.value } })}/>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div><label className="label">Title</label>
          <input className="input" value={resume.basics.title || ""} onChange={e => setResume({ basics: { title: e.target.value } })}/>
        </div>
        <div><label className="label">Email</label>
          <input className="input" value={resume.basics.email || ""} onChange={e => setResume({ basics: { email: e.target.value } })}/>
        </div>
        <div><label className="label">Phone</label>
          <input className="input" value={resume.basics.phone || ""} onChange={e => setResume({ basics: { phone: e.target.value } })}/>
        </div>
      </div>
      <div>
        <label className="label">Summary</label>
        <textarea className="input h-28" value={resume.summary || ""} onChange={e => setResume({ summary: e.target.value })}/>
      </div>
      <div>
        <label className="label">Skills (comma-separated)</label>
        <input className="input" value={skills} onChange={(e) => { setSkills(e.target.value); setResume({ skills: e.target.value.split(",").map(s=>s.trim()).filter(Boolean) }) }}/>
      </div>
      <div>
        <label className="label">Target role / goal</label>
        <input className="input" value={goal} onChange={(e)=>setGoal(e.target.value)} />
      </div>
    </div>
  );
}
