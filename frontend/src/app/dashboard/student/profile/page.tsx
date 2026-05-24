"use client";

import { FormEvent, useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { api, Profile } from "@/lib/api";

export default function StudentProfilePage() {
  const [profile, setProfile] = useState<Partial<Profile>>({});
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getProfile().then(setProfile).finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const updated = await api.updateProfile(profile);
    setProfile(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  if (loading) return <RequireAuth role="student"><p>Loading…</p></RequireAuth>;

  return (
    <RequireAuth role="student">
      <DashboardShell role="student">
        <h1 className="text-2xl font-bold">Your profile</h1>
        <p className="mt-1 text-sm text-slate-600">Mini-LinkedIn for better AI matching.</p>
        <form onSubmit={handleSubmit} className="mt-6 max-w-xl space-y-4 rounded-xl border bg-white p-6">
          <Input label="Headline" value={profile.headline || ""} onChange={(e) => setProfile({ ...profile, headline: e.target.value })} />
          <label className="block text-sm font-medium text-slate-700">Bio</label>
          <textarea className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" rows={3} value={profile.bio || ""} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} />
          <Input label="Education" value={profile.education || ""} onChange={(e) => setProfile({ ...profile, education: e.target.value })} />
          <Input label="Skills (comma-separated)" value={profile.skills || ""} onChange={(e) => setProfile({ ...profile, skills: e.target.value })} />
          <label className="block text-sm font-medium text-slate-700">Projects</label>
          <textarea className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" rows={3} value={profile.projects || ""} onChange={(e) => setProfile({ ...profile, projects: e.target.value })} />
          <Input label="GitHub URL" value={profile.github_url || ""} onChange={(e) => setProfile({ ...profile, github_url: e.target.value })} />
          <Input label="Portfolio URL" value={profile.portfolio_url || ""} onChange={(e) => setProfile({ ...profile, portfolio_url: e.target.value })} />
          <Input label="Location" value={profile.location || ""} onChange={(e) => setProfile({ ...profile, location: e.target.value })} />
          <Button type="submit">{saved ? "Saved!" : "Save profile"}</Button>
        </form>
      </DashboardShell>
    </RequireAuth>
  );
}
