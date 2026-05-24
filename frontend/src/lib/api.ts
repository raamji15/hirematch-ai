const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export type UserRole = "student" | "recruiter";

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
}

export interface Profile {
  id: number;
  user_id: number;
  headline?: string;
  bio?: string;
  education?: string;
  skills?: string;
  projects?: string;
  github_url?: string;
  portfolio_url?: string;
  location?: string;
}

export interface Resume {
  id: number;
  filename: string;
  raw_text?: string;
  parsed_skills?: string;
  ai_improved_text?: string;
  resume_score?: number;
  ai_feedback?: string;
  created_at: string;
}

export interface Job {
  id: number;
  recruiter_id: number;
  title: string;
  company: string;
  description: string;
  required_skills: string;
  experience_years?: number;
  salary_range?: string;
  location?: string;
  is_active: boolean;
  created_at: string;
}

export interface MatchResult {
  job_id: number;
  job_title: string;
  company: string;
  match_score: number;
  missing_skills: string[];
  matching_skills: string[];
  summary: string;
}

export interface CandidateRank {
  candidate_id: number;
  candidate_name: string;
  match_score: number;
  missing_skills: string[];
  ai_summary: string;
  application_id?: number;
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...options.headers,
  };
  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || "Request failed");
  }
  return res.json();
}

export const api = {
  register: (data: {
    email: string;
    password: string;
    full_name: string;
    role: UserRole;
  }) =>
    request<{ access_token: string; user: User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: async (email: string, password: string) => {
    const form = new URLSearchParams();
    form.append("username", email);
    form.append("password", password);
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Login failed" }));
      throw new Error(err.detail || "Login failed");
    }
    return res.json() as Promise<{ access_token: string; user: User }>;
  },

  me: () => request<User>("/api/auth/me"),

  getProfile: () => request<Profile>("/api/profiles/me"),
  updateProfile: (data: Partial<Profile>) =>
    request<Profile>("/api/profiles/me", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  listResumes: () => request<Resume[]>("/api/resumes/"),
  uploadResume: async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    const token = getToken();
    const res = await fetch(`${API_URL}/api/resumes/upload`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    });
    if (!res.ok) throw new Error((await res.json()).detail || "Upload failed");
    return res.json() as Promise<Resume>;
  },
  improveResume: (id: number, body?: { achievements?: string; projects?: string }) =>
    request<Resume>(`/api/resumes/${id}/improve`, {
      method: "POST",
      body: JSON.stringify(body || {}),
    }),

  listJobs: () => request<Job[]>("/api/jobs/"),
  createJob: (data: Omit<Job, "id" | "recruiter_id" | "is_active" | "created_at">) =>
    request<Job>("/api/jobs/", { method: "POST", body: JSON.stringify(data) }),
  myPostings: () => request<Job[]>("/api/jobs/my-postings"),
  getRecommendations: () => request<MatchResult[]>("/api/jobs/match/recommendations"),
  applyToJob: (jobId: number, resumeId?: number) =>
    request(`/api/jobs/${jobId}/apply?${resumeId ? `resume_id=${resumeId}` : ""}`, {
      method: "POST",
    }),
  rankCandidates: (jobId: number) =>
    request<CandidateRank[]>(`/api/jobs/${jobId}/candidates`),
};
