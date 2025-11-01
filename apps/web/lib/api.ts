const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";

async function api<T = any>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    cache: "no-store",
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json() as Promise<T>;
}

export const getHealth = () => api<{ ok: boolean }>("/health");
export const getTemplates = () => api<{ templates: { id: string; name: string }[] }>("/api/templates");
export const postScore = (payload: any) =>
  api<{ score: number; rubric: any[]; missingKeywords: string[]; suggestions: string[] }>("/api/resume/score", {
    method: "POST",
    body: JSON.stringify(payload),
  });
export const postExport = (payload: any) => api<{ url: string }>("/api/export/pdf", {
  method: "POST",
  body: JSON.stringify(payload),
});
export const postImportLinkedIn = (file: File) => {
  const fd = new FormData(); fd.append("file", file);
  return fetch(`${API_BASE}/api/import/linkedin-export`, { method: "POST", body: fd }).then(r => r.json());
};
export const postImportResume = (file: File) => {
  const fd = new FormData(); fd.append("file", file);
  return fetch(`${API_BASE}/api/import/resume-file`, { method: "POST", body: fd }).then(r => r.json());
};
