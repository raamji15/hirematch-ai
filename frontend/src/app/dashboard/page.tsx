"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function DashboardRedirect() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    router.replace(
      user.role === "recruiter" ? "/dashboard/recruiter" : "/dashboard/student"
    );
  }, [user, loading, router]);

  return (
    <div className="flex min-h-screen items-center justify-center text-slate-500">
      Loading dashboard…
    </div>
  );
}
