import { Suspense } from "react";
import Link from "next/link";
import AcmeLogo from "@/app/ui/acme-logo";
import NavLinks from "@/app/ui/dashboard/nav-links";

export default function SideNav() {
  return (
    <div className="flex h-full flex-col border-b border-slate-800 bg-slate-950 px-3 py-4 md:border-b-0 md:border-r md:px-3">
      <Link
        className="mb-3 flex h-20 items-end justify-start rounded-xl border border-slate-800 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-4 transition-colors hover:border-indigo-500/50 md:h-32"
        href="/"
      >
        <div className="w-full text-slate-100">
          <AcmeLogo />
        </div>
      </Link>
      <div className="flex grow flex-row justify-between gap-1.5 overflow-x-auto md:flex-col md:overflow-visible">
        <Suspense fallback={<div className="h-[44px]" />}>
          <NavLinks />
        </Suspense>
        <div className="hidden h-auto w-full grow rounded-lg border border-slate-800/60 bg-slate-900/40 md:block" />
        <Link
          href="/"
          className="flex h-[44px] grow items-center justify-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white md:flex-none md:justify-start"
        >
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  );
}
