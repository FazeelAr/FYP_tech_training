"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import AcmeLogo from "@/app/ui/acme-logo";
import NavLinks from "@/app/ui/dashboard/nav-links";

export default function SideNav() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <aside className="flex flex-col border-b border-neutral-800 bg-[#161920] md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
      <div className="flex h-16 items-center justify-between border-b border-neutral-800 px-4">
        <Link href="/" className="focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
          <AcmeLogo />
        </Link>
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-700 text-neutral-300 transition-colors duration-150 hover:bg-neutral-800 md:hidden"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            {menuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      <nav
        className={`${menuOpen ? "flex" : "hidden"} flex-col gap-1 p-3 md:flex md:grow`}
        aria-label="Main navigation"
      >
        <Suspense fallback={<div className="h-10" />}>
          <NavLinks onNavigate={() => setMenuOpen(false)} />
        </Suspense>
        <div className="mt-auto border-t border-neutral-800 pt-3">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="flex h-10 items-center rounded-lg px-3 text-sm font-medium text-neutral-400 transition-colors duration-150 hover:bg-neutral-800 hover:text-neutral-100"
          >
            Back to home
          </Link>
        </div>
      </nav>
    </aside>
  );
}
