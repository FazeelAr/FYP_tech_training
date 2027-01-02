"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError, authRequest } from "@/app/lib/skeleton-api";
import AcmeLogo from "@/app/ui/acme-logo";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await authRequest(mode, email, password);
      router.push("/tenders/new");
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 409 || err.status === 400)) {
        setError(
          err.status === 409
            ? "An account with this email already exists."
            : err.status === 401
            ? "Invalid email or password."
            : "Please check your details and try again."
        );
      } else {
        setError("Unable to complete authentication right now. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0f1115] p-6 text-neutral-100">
      <div className="w-full max-w-md rounded-lg border border-neutral-800 bg-[#161920] p-6">
        <div className="mb-6 flex items-center justify-between gap-4">
          <AcmeLogo />
          <Link
            href="/"
            className="text-sm text-blue-400 transition-colors duration-150 hover:text-blue-300"
          >
            Home
          </Link>
        </div>

        <h1 className="text-2xl font-semibold text-neutral-100">
          {mode === "login" ? "Sign in" : "Create account"}
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Sign in to upload tender documents and review compliance reports.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="auth-email"
              className="mb-1 block text-xs font-medium text-neutral-300"
            >
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-md border border-neutral-700 bg-[#0f1115] px-3 py-2 text-sm text-neutral-100 placeholder-neutral-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1 block text-xs font-medium text-neutral-300"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded-md border border-neutral-700 bg-[#0f1115] px-3 py-2 text-sm text-neutral-100 placeholder-neutral-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-md border border-red-500/40 bg-red-950/30 p-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-500 disabled:opacity-60"
          >
            {submitting
              ? "Please wait..."
              : mode === "login"
              ? "Log in"
              : "Register"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-neutral-400">
          {mode === "login" ? (
            <>
              Need an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError(null);
                }}
                className="font-medium text-blue-400 transition-colors duration-150 hover:text-blue-300"
              >
                Register
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className="font-medium text-blue-400 transition-colors duration-150 hover:text-blue-300"
              >
                Log in
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
