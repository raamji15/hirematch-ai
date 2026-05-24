"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { api, CandidateRank, Job } from "@/lib/api";

export default function RecruiterJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<number | null>(null);
  const [candidates, setCandidates] = useState<CandidateRank[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.myPostings().then(setJobs).finally(() => setLoading(false));
  }, []);

  async function loadCandidates(jobId: number) {
    setSelectedJob(jobId);
    const ranked = await api.rankCandidates(jobId);
    setCandidates(ranked);
  }

  return (
    <RequireAuth role="recruiter">
      <DashboardShell role="recruiter">
        <h1 className="text-2xl font-bold">My jobs</h1>
        <p className="mt-1 text-sm text-slate-600">AI candidate ranking and summaries.</p>
        {loading ? (
          <p className="mt-8 text-slate-500">Loading...</p>
        ) : jobs.length === 0 ? (
          <p className="mt-8 text-slate-500">
            No jobs yet.{" "}
            <Link href="/dashboard/recruiter/post" className="text-indigo-600 hover:underline">
              Post your first job
            </Link>
          </p>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            <div className="space-y-3">
              {jobs.map((job) => (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => loadCandidates(job.id)}
                  className={`w-full rounded-xl border bg-white p-4 text-left transition ${
                    selectedJob === job.id ? "border-indigo-400 ring-2 ring-indigo-100" : "hover:border-slate-300"
                  }`}
                >
                  <p className="font-semibold">{job.title}</p>
                  <p className="text-sm text-slate-500">{job.company}</p>
                </button>
              ))}
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Top candidates</h2>
              {selectedJob == null ? (
                <p className="mt-4 text-sm text-slate-500">Select a job to see AI-ranked candidates.</p>
              ) : candidates.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">No applications yet for this job.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {candidates.map((c, i) => (
                    <div key={c.candidate_id} className="rounded-xl border bg-white p-4">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">
                          #{i + 1} {c.candidate_name}
                        </p>
                        <span className="text-sm font-semibold text-indigo-600">
                          {c.match_score.toFixed(0)}%
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-600">{c.ai_summary}</p>
                      {c.missing_skills.length > 0 && (
                        <p className="mt-2 text-xs text-amber-700">
                          Gaps: {c.missing_skills.join(", ")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </DashboardShell>
    </RequireAuth>
  );
}
