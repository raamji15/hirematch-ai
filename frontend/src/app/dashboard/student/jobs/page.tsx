"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { Button } from "@/components/ui/Button";
import { api, Job, MatchResult } from "@/lib/api";

export default function StudentJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.listJobs(), api.getRecommendations().catch(() => [])])
      .then(([allJobs, recs]) => {
        setJobs(allJobs);
        setMatches(recs);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function apply(jobId: number) {
    try {
      await api.applyToJob(jobId);
      alert("Application submitted with AI match score!");
    } catch (e) {
      alert(e instanceof Error ? e.message : "Apply failed");
    }
  }

  const display: MatchResult[] =
    matches.length > 0
      ? matches
      : jobs.map((j) => ({
          job_id: j.id,
          job_title: j.title,
          company: j.company,
          match_score: 0,
          missing_skills: [],
          matching_skills: [],
          summary: j.description.slice(0, 120) + "...",
        }));

  return (
    <RequireAuth role="student">
      <DashboardShell role="student">
        <h1 className="text-2xl font-bold">Job matches</h1>
        <p className="mt-1 text-sm text-slate-600">AI matching agent — scores and missing skills.</p>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
        {loading ? (
          <p className="mt-8 text-slate-500">Loading...</p>
        ) : (
          <div className="mt-8 space-y-4">
            {display.map((m) => (
              <article key={m.job_id} className="rounded-xl border bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-semibold text-slate-900">{m.job_title}</h2>
                    <p className="text-sm text-slate-500">{m.company}</p>
                  </div>
                  {m.match_score > 0 && (
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
                      {m.match_score.toFixed(0)}% match
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm text-slate-600">{m.summary}</p>
                {m.missing_skills.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-medium text-amber-700">Missing skills</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {m.missing_skills.map((s) => (
                        <span key={s} className="rounded bg-amber-50 px-2 py-0.5 text-xs text-amber-800">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {m.matching_skills.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {m.matching_skills.map((s) => (
                      <span key={s} className="rounded bg-emerald-50 px-2 py-0.5 text-xs text-emerald-800">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
                <Button className="mt-4" size="sm" onClick={() => apply(m.job_id)}>
                  Apply with AI scoring
                </Button>
              </article>
            ))}
          </div>
        )}
      </DashboardShell>
    </RequireAuth>
  );
}
