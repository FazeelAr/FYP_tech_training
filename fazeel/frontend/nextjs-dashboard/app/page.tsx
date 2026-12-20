import Image from "next/image";
import Link from "next/link";
import AcmeLogo from "@/app/ui/acme-logo";
import { lusitana } from "@/app/ui/fonts";
import styles from "@/app/ui/home.module.css";

export default function Page() {
  return (
    <main className="flex min-h-screen flex-col p-6">
      {/* Header bar with custom logo component */}
      <div className="flex h-20 shrink-0 items-end rounded-lg bg-blue-500 p-4 md:h-40">
        <AcmeLogo />
      </div>

      <div className="mt-4 flex grow flex-col gap-4 md:flex-row">
        {/* Left column: CSS Modules, Lusitana font, and Link navigation */}
        <div className="flex flex-col justify-center gap-6 rounded-lg bg-gray-50 px-6 py-10 md:w-2/5 md:px-16">
          {/* Chapter 2: CSS Module shape */}
          <div className={styles.shape} />

          {/* Chapter 3: Secondary Google Font (Lusitana) */}
          <p
            className={`${lusitana.className} text-xl text-gray-800 md:text-3xl md:leading-normal`}
          >
            <strong>Welcome to Acme.</strong> Built while following the{" "}
            <a
              href="https://nextjs.org/learn/dashboard-app"
              className="text-blue-500 hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              Next.js Learn Course
            </a>{" "}
            (Chapters 1–5).
          </p>

          {/* Chapter 5: Client-side navigation using next/link */}
          <Link
            href="/dashboard"
            className="flex items-center gap-3 self-start rounded-lg bg-blue-500 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-400 md:text-base"
          >
            <span>Go to Dashboard</span>
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>

        {/* Right column: Chapter 3 Image Optimization with next/image */}
        <div className="flex items-center justify-center rounded-lg border border-gray-200 bg-white p-6 md:w-3/5 md:px-20 md:py-12">
          <div className="flex flex-col items-center gap-4">
            {/* Desktop preview image */}
            <Image
              src="/window.svg"
              width={260}
              height={260}
              className="hidden md:block"
              alt="Desktop dashboard preview illustration"
            />
            {/* Mobile preview image */}
            <Image
              src="/globe.svg"
              width={180}
              height={180}
              className="block md:hidden"
              alt="Mobile dashboard preview illustration"
            />
            <p className="text-sm text-gray-500">
              Rendered with <code className="font-mono">next/image</code>{" "}
              (responsive desktop &amp; mobile)
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
