import Image from "next/image";
import Link from "next/link";
import AcmeLogo from "@/app/ui/acme-logo";
import { lusitana } from "@/app/ui/fonts";
import styles from "@/app/ui/home.module.css";

export default function Page() {
  return (
    <main className="flex min-h-screen flex-col bg-slate-950 p-6 text-slate-100">
      {/* Header bar with custom logo component */}
      <div className="flex h-20 shrink-0 items-end rounded-xl border border-slate-800 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-5 md:h-40">
        <AcmeLogo />
      </div>

      <div className="mt-4 flex grow flex-col gap-4 md:flex-row">
        {/* Left column: CSS Modules, Lusitana font, and Link navigation */}
        <div className="flex flex-col justify-center gap-6 rounded-xl border border-slate-800 bg-slate-900/80 px-6 py-10 md:w-2/5 md:px-16">
          {/* Chapter 2: CSS Module shape */}
          <div className={styles.shape} />

          {/* Chapter 3: Secondary Google Font (Lusitana) */}
          <p
            className={`${lusitana.className} text-xl text-slate-200 md:text-3xl md:leading-normal`}
          >
            <strong className="text-white">Welcome to TenderPulse.</strong>{" "}
            Built with the{" "}
            <a
              href="https://nextjs.org/learn/dashboard-app"
              className="text-sky-400 hover:text-sky-300 hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              Next.js Learn Course
            </a>{" "}
            and powered by FastAPI + PostgreSQL + Celery + Claude.
          </p>

          {/* Chapter 5: Client-side navigation using next/link */}
          <div className="flex flex-wrap gap-3">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-indigo-500 md:text-base"
            >
              <span>Go to Dashboard</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
            <Link
              href="/login"
              className="flex items-center rounded-lg border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-700 md:text-base"
            >
              Sign in
            </Link>
          </div>
        </div>

        {/* Right column: Chapter 3 Image Optimization with next/image */}
        <div className="flex items-center justify-center rounded-xl border border-slate-800 bg-slate-900/60 p-6 md:w-3/5 md:px-20 md:py-12">
          <div className="flex flex-col items-center gap-5">
            <Image
              src="/window.svg"
              width={260}
              height={260}
              className="hidden opacity-90 invert md:block"
              alt="Desktop dashboard preview illustration"
            />
            <Image
              src="/globe.svg"
              width={180}
              height={180}
              className="block opacity-90 invert md:hidden"
              alt="Mobile dashboard preview illustration"
            />
            <p className="text-sm text-slate-400">
              Rendered with <code className="font-mono text-sky-400">next/image</code>{" "}
              (responsive desktop &amp; mobile)
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
