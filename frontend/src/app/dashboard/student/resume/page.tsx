"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { Button } from "@/components/ui/Button";
import { api, Resume } from "@/lib/api";

export default function StudentResumePage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selected, setSelected] = useState<Resume | null>(null);
  const [uploading, setUploading] = useState(false);
  const [improving, setImproving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const list = await api.listResumes();
    setResumes(list);
    if (list.length && !selected) setSelected(list[0]);
  }

  useEffect(() => {
    load().catch(() => setError("Could not load resumes"));
  }, []);

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const resume = await api.uploadResume(file);
      setSelected(resume);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function onImprove() {
    if (!selected) return;
    setImproving(true);
    setError("");
    try {
      const improved = await api.improveResume(selected.id);
      setSelected(improved);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "AI improve failed");
    } finally {
      setImproving(false);
    }
  }

  return (
    <RequireAuth role="student">
      <DashboardShell role="student">
        <h1 className="text-2xl font-bold">Resume</h1>
        <p className="mt-1 text-sm text-slate-600">Upload PDF → AI improves bullets & scores your resume.</p>

        {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <div className="mt-6 flex flex-wrap gap-4">
          <label className="cursor-pointer">
            <span className="inline-flex items-center rounded-lg border border-dashed border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:border-indigo-400">
              {uploading ? "Uploading…" : "Upload PDF resume"}
            </span>
            <input type="file" accept=".pdf" className="hidden" onChange={onUpload} disabled={uploading} />
          </label>
          {selected && (
            <Button onClick={onImprove} disabled={improving}>
              {improving ? "AI improving…" : "Run AI resume agent"}
            </Button>
          )}
        </div>

        {resumes.length > 0 && (
          <div className="mt-4 flex gap-2 flex-wrap">
            {resumes.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelected(r)}
                className={`rounded-lg px-3 py-1 text-sm ${selected?.id === r.id ? "bg-indigo-100 text-indigo-800" : "bg-slate-100 text-slate-700"}`}
              >
                {r.filename}
              </button>
            ))}
          </div>
        )}

        {selected && (
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border bg-white p-5">
              <h2 className="font-semibold">Parsed skills</h2>
              <p className="mt-2 text-sm text-slate-600">{selected.parsed_skills || "—"}</p>
              {selected.resume_score != null && (
                <p className="mt-4 text-3xl font-bold text-indigo-600">{selected.resume_score}/100</p>
              )}
              {selected.ai_feedback && (
                <p className="mt-2 text-sm text-slate-600">{selected.ai_feedback}</p>
              )}
            </div>
            <div className="rounded-xl border bg-white p-5">
              <h2 className="font-semibold">AI-improved bullets</h2>
              <pre className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                {selected.ai_improved_text || "Click “Run AI resume agent” to generate."}
              </pre>
            </div>
          </div>
        )}
      </DashboardShell>
    </RequireAuth>
  );
}
