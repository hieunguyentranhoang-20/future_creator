"use client";
import { useState } from "react";
import { postScore } from "../lib/api";
import { useResume } from "../store/resume";

export default function ScoreCard() {
  const { resume, goal } = useResume();
  const [loading, setLoading] = useState(false);
  const [resp, setResp] = useState<{score:number; rubric:any[]; missingKeywords:string[]; suggestions:string[]}|null>(null);
  const [error, setError] = useState<string>("");

  async function run() {
    setLoading(true); setError("");
    try {
      const r = await postScore({ resume, targetRole: goal, locale: resume.locale || "en" });
      setResp(r);
    } catch (e:any) { setError(e.message || "Failed"); }
    finally { setLoading(false); }
  }

  return (
    <div className="card grid gap-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Resume Score</h3>
        <button onClick={run} className="btn" disabled={loading}>{loading ? "Scoring…" : "Run score"}</button>
      </div>
      {error && <div className="text-red-400">{error}</div>}
      {resp && (
        <div className="grid gap-3">
          <div className="text-5xl font-bold">{resp.score}/100</div>
          <div className="grid md:grid-cols-2 gap-3">
            <div>
              <div className="label">Suggestions</div>
              <ul className="list-disc ml-5 opacity-90">{resp.suggestions.map((s,i)=><li key={i}>{s}</li>)}</ul>
            </div>
            <div>
              <div className="label">Missing keywords</div>
              <div className="flex flex-wrap gap-2">
                {resp.missingKeywords.map((k,i)=><span key={i} className="badge">{k}</span>)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
