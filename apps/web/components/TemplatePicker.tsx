"use client";
import { useEffect, useState } from "react";
import { getTemplates, postExport } from "../lib/api";
import { useResume } from "../store/resume";

export default function TemplatePicker() {
  const { resume } = useResume();
  const [templates, setTemplates] = useState<{id:string;name:string}[]>([]);
  const [selected, setSelected] = useState("clean");
  const [url, setUrl] = useState<string>(""); const [loading, setLoading] = useState(false);

  useEffect(()=>{ getTemplates().then(d => setTemplates(d.templates)).catch(()=>setTemplates([])) }, []);

  async function runExport() {
    setLoading(true);
    try {
      const r = await postExport({ resume, templateId: selected, paper: "A4", locale: resume.locale || "en" });
      setUrl(r.url);
    } finally { setLoading(false); }
  }

  return (
    <div className="card grid gap-4">
      <div className="label">Template</div>
      <div className="flex flex-wrap gap-3">
        {templates.map(t=>(
          <button key={t.id}
            className={`badge ${selected===t.id ? "ring-2 ring-purple-400" : ""}`}
            onClick={()=>setSelected(t.id)}>
            {t.name}
          </button>
        ))}
      </div>
      <button className="btn w-fit" onClick={runExport} disabled={loading}>
        {loading ? "Exporting…" : "Export PDF"}
      </button>
      {url && <a className="link" href={url} target="_blank" rel="noreferrer">Open exported PDF</a>}
    </div>
  );
}
