"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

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
  { name: "Login", href: "/login" },
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <>
      {links.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.name}
            href={link.href}
            className={clsx(
              "flex h-[44px] grow items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors md:flex-none md:justify-start",
              isActive
                ? "border-indigo-500/50 bg-indigo-600/20 text-sky-300"
                : "border-transparent bg-slate-900 text-slate-300 hover:border-slate-700 hover:bg-slate-800 hover:text-white"
            )}
          >
            <span>{link.name}</span>
          </Link>
        );
      })}
    </>
  );
}
