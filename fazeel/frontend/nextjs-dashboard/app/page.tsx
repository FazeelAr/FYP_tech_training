import Link from "next/link";
import AcmeLogo from "@/app/ui/acme-logo";

export default function Page() {
  return (
    <main className="flex min-h-screen flex-col bg-[#0f1115] text-neutral-100">
      <header className="flex h-16 items-center justify-between border-b border-neutral-800 bg-[#161920] px-6">
        <AcmeLogo />
        <nav className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg border border-neutral-700 px-4 py-2 text-sm font-medium text-neutral-200 transition-colors duration-150 hover:bg-neutral-800"
          >
            Sign in
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-500"
          >
            Open dashboard
          </Link>
        </nav>
      </header>

      <section className="mx-auto flex w-full max-w-3xl grow flex-col justify-center px-6 py-16">
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-100">
          Tender review and compliance dashboard
        </h1>
        <p className="mt-4 max-w-xl text-base text-neutral-400">
          Browse tender notices, upload tender documents for requirement
          extraction, and review cited compliance outcomes in one workspace.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/dashboard"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-blue-500"
          >
            Go to dashboard
          </Link>
          <Link
            href="/tenders/new"
            className="rounded-lg border border-neutral-700 bg-[#161920] px-5 py-2.5 text-sm font-medium text-neutral-200 transition-colors duration-150 hover:bg-neutral-800"
          >
            Upload tender
          </Link>
        </div>
      </section>
    </main>
  );
}
