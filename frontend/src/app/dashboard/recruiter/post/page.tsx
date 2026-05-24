"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { api } from "@/lib/api";

export default function PostJobPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setLoading(true);
    setError("");
    try {
      await api.createJob({
        title: form.get("title") as string,
        company: form.get("company") as string,
        description: form.get("description") as string,
        required_skills: form.get("required_skills") as string,
        experience_years: Number(form.get("experience_years")) || undefined,
        salary_range: (form.get("salary_range") as string) || undefined,
        location: (form.get("location") as string) || undefined,
      });
      router.push("/dashboard/recruiter/jobs");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to post job");
    } finally {
      setLoading(false);
    }
  }

  return (
    <RequireAuth role="recruiter">
      <DashboardShell role="recruiter">
        <h1 className="text-2xl font-bold">Post a job</h1>
        <form onSubmit={handleSubmit} className="mt-6 max-w-xl space-y-4 rounded-xl border bg-white p-6">
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Input name="title" label="Job title" required />
          <Input name="company" label="Company" required />
          <Input name="location" label="Location" />
          <Input name="salary_range" label="Salary range" />
          <Input name="experience_years" label="Experience (years)" type="number" min={0} />
          <Input name="required_skills" label="Required skills (comma-separated)" required />
          <label className="block text-sm font-medium text-slate-700">Description</label>
          <textarea name="description" required rows={6} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
          <Button type="submit" disabled={loading}>{loading ? "Posting..." : "Publish job"}</Button>
        </form>
      </DashboardShell>
    </RequireAuth>
  );
}
