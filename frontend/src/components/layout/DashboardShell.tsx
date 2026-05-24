"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Navbar } from "./Navbar";

const studentLinks = [
  { href: "/dashboard/student", label: "Overview" },
  { href: "/dashboard/student/profile", label: "Profile" },
  { href: "/dashboard/student/resume", label: "Resume" },
  { href: "/dashboard/student/jobs", label: "Job matches" },
];

const recruiterLinks = [
  { href: "/dashboard/recruiter", label: "Overview" },
  { href: "/dashboard/recruiter/jobs", label: "My jobs" },
  { href: "/dashboard/recruiter/post", label: "Post job" },
];

export function DashboardShell({
  role,
  children,
}: {
  role: "student" | "recruiter";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const links = role === "recruiter" ? recruiterLinks : studentLinks;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="mx-auto flex max-w-6xl gap-8 px-4 py-8">
        <aside className="hidden w-48 shrink-0 md:block">
          <nav className="space-y-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  pathname === link.href
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
