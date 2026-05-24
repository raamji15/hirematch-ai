"use client";

import Link from "next/link";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";

export default function StudentDashboard() {
  const { user } = useAuth();

  return (
    <RequireAuth role="student">
      <DashboardShell role="student">
        <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.full_name}</h1>
        <p className="mt-2 text-slate-600">
          Your AI hiring copilot. Complete these steps to unlock job matches.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            { step: "1", title: "Build profile", href: "/dashboard/student/profile" },
            { step: "2", title: "Upload resume", href: "/dashboard/student/resume" },
            { step: "3", title: "View job matches", href: "/dashboard/student/jobs" },
          ].map((item) => (
            <Link
              key={item.step}
              href={item.href}
              className="rounded-xl border bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
            >
              <span className="text-xs font-semibold text-indigo-600">Step {item.step}</span>
              <p className="mt-2 font-medium text-slate-900">{item.title}</p>
            </Link>
          ))}
        </div>
        <div className="mt-8">
          <Link href="/dashboard/student/resume">
            <Button>Upload resume</Button>
          </Link>
        </div>
      </DashboardShell>
    </RequireAuth>
  );
}
