"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getCurrentUser, logoutUser } from "@/app/lib/skeleton-api";

interface NavLinkItem {
  name: string;
  href: string;
}

const links: NavLinkItem[] = [
  { name: "Home", href: "/dashboard" },
  { name: "Tenders", href: "/dashboard/tenders" },
  { name: "Upload Tender", href: "/tenders/new" },
  { name: "Invoices", href: "/dashboard/invoices" },
  { name: "Customers", href: "/dashboard/customers" },
];

export default function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((user) => {
        if (active) setIsLoggedIn(Boolean(user));
      })
      .catch(() => {
        if (active) setIsLoggedIn(false);
      });

    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutUser();
    } finally {
      setIsLoggedIn(false);
      setLoggingOut(false);
      onNavigate?.();
      router.push("/login");
    }
  }

  return (
    <>
      {links.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.name}
            href={link.href}
            onClick={onNavigate}
            className={clsx(
              "flex h-10 items-center rounded-lg px-3 text-sm font-medium transition-colors duration-150",
              isActive
                ? "bg-blue-600/15 text-blue-400"
                : "text-neutral-300 hover:bg-neutral-800 hover:text-neutral-100"
            )}
          >
            {link.name}
          </Link>
        );
      })}

      {isLoggedIn ? (
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex h-10 w-full items-center rounded-lg px-3 text-left text-sm font-medium text-neutral-300 transition-colors duration-150 hover:bg-neutral-800 hover:text-neutral-100 disabled:opacity-60"
        >
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      ) : (
        <Link
          href="/login"
          onClick={onNavigate}
          className={clsx(
            "flex h-10 items-center rounded-lg px-3 text-sm font-medium transition-colors duration-150",
            pathname === "/login"
              ? "bg-blue-600/15 text-blue-400"
              : "text-neutral-300 hover:bg-neutral-800 hover:text-neutral-100"
          )}
        >
          Login
        </Link>
      )}
    </>
  );
}
