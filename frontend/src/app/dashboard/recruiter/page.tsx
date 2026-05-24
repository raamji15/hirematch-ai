"use client";

import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";

export default function RecruiterDashboard() {
  const { user } = useAuth();

  return (
    <RequireAuth role="recruiter">
      <DashboardShell role="recruiter">
        <h1 className="text-2xl font-bold">Recruiter dashboard</h1>
        <p className="mt-2 text-slate-600">Welcome, {user?.full_name}. AI-rank candidates and save hiring time.</p>
        <div className="mt-8 flex gap-4">
          <Link href="/dashboard/recruiter/post">
            <Button>Post a job</Button>
          </Link>
          <Link href="/dashboard/recruiter/jobs">
            <Button variant="secondary">View my jobs</Button>
          </Link>
        </div>
      </DashboardShell>
    </RequireAuth>
  );
}
