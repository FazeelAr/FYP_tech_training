export const SKELETON_API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export interface AuthUser {
  id: number;
  email: string;
  created_at: string;
}

export interface UploadedTenderSummary {
  id: number;
  filename: string;
  status: "processing" | "done" | "failed" | string;
  error_message: string | null;
  created_at: string;
}

export interface RequirementResult {
  id: number;
  requirement_text: string;
  outcome: string;
  citation: string;
  confidence: string | null;
  citation_is_verbatim: boolean;
}

export interface UploadedTenderDetail extends UploadedTenderSummary {
  requirements: RequirementResult[];
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function parseErrorMessage(response: Response): Promise<string> {
  if (response.status === 401) {
    return "Invalid credentials or session expired.";
  }
  if (response.status === 409) {
    return "An account with this email already exists.";
  }
  if (response.status === 400) {
    return "Please check your input and try again.";
  }
  return "Request failed. Please try again later.";
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const res = await fetch(`${SKELETON_API_URL}/auth/me`, {
    credentials: "include",
    cache: "no-store",
  });
  if (res.status === 401) return null;
  if (!res.ok) throw new ApiError(res.status, await parseErrorMessage(res));
  return (await res.json()) as AuthUser;
}

export async function authRequest(
  mode: "login" | "register",
  email: string,
  password: string
): Promise<AuthUser> {
  const res = await fetch(`${SKELETON_API_URL}/auth/${mode}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new ApiError(res.status, await parseErrorMessage(res));
  return (await res.json()) as AuthUser;
}

export async function logoutUser(): Promise<void> {
  await fetch(`${SKELETON_API_URL}/auth/logout`, {
    method: "POST",
    credentials: "include",
  });
}

export async function uploadTender(
  file: File
): Promise<{ tender_id: number; status: string }> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${SKELETON_API_URL}/skeleton/tenders`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });
  if (!res.ok) throw new ApiError(res.status, await parseErrorMessage(res));
  return (await res.json()) as { tender_id: number; status: string };
}

export async function listUploadedTenders(): Promise<UploadedTenderSummary[]> {
  const res = await fetch(`${SKELETON_API_URL}/skeleton/tenders`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) throw new ApiError(res.status, await parseErrorMessage(res));
  return (await res.json()) as UploadedTenderSummary[];
}

export async function getUploadedTender(
  id: string
): Promise<UploadedTenderDetail | null> {
  const res = await fetch(
    `${SKELETON_API_URL}/skeleton/tenders/${encodeURIComponent(id)}`,
    {
      credentials: "include",
      cache: "no-store",
    }
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new ApiError(res.status, await parseErrorMessage(res));
  return (await res.json()) as UploadedTenderDetail;
}

export function getTenderReportPdfUrl(id: string | number): string {
  return `${SKELETON_API_URL}/skeleton/tenders/${encodeURIComponent(String(id))}/report.pdf`;
}

export async function createCheckoutSession(): Promise<{ url: string }> {
  const res = await fetch(`${SKELETON_API_URL}/checkout`, {
    method: "POST",
    credentials: "include",
  });
  if (!res.ok) throw new ApiError(res.status, await parseErrorMessage(res));
  return (await res.json()) as { url: string };
}
