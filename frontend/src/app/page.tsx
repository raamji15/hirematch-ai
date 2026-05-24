import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-indigo-50/30">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-16">
        <section className="text-center">
          <p className="mb-4 inline-flex rounded-full bg-indigo-50 px-4 py-1 text-sm font-medium text-indigo-700">
            Phase 1 MVP — AI hiring for fresh graduates
          </p>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            AI recruiter for students & early-career talent
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
            Upload your resume, get AI improvements, discover matched jobs, and see
            exactly which skills you&apos;re missing. Recruiters rank candidates in seconds.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/signup?role=student">
              <Button size="lg">I&apos;m a student</Button>
            </Link>
            <Link href="/signup?role=recruiter">
              <Button variant="secondary" size="lg">
                I&apos;m a recruiter
              </Button>
            </Link>
          </div>
        </section>

        <section className="mt-24 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Resume Agent",
              desc: "AI rewrites bullet points, scores your resume, and suggests ATS keywords.",
            },
            {
              title: "Matching Agent",
              desc: "Compare your profile to job descriptions — match % and missing skills.",
            },
            {
              title: "Recruiter Intelligence",
              desc: "Post jobs, AI-rank applicants, and get candidate summaries instantly.",
            },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h3 className="font-semibold text-slate-900">{card.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{card.desc}</p>
            </div>
          ))}
        </section>

        <section className="mt-24 rounded-2xl border border-indigo-100 bg-indigo-600 px-8 py-12 text-center text-white">
          <h2 className="text-2xl font-bold">Prove AI improves hiring — starting today</h2>
          <p className="mx-auto mt-3 max-w-xl text-indigo-100">
            Not a LinkedIn killer. A focused tool: resume + matching + recruiter workflow.
          </p>
          <Link href="/signup" className="mt-6 inline-block">
            <Button variant="secondary" size="lg">
              Start free
            </Button>
          </Link>
        </section>
      </main>
    </div>
  );
}
