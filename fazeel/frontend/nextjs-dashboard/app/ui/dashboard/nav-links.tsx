"use client";

// Chapter 5: Navigating Between Pages using <Link>, usePathname(), and clsx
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
  { name: "Invoices", href: "/dashboard/invoices" },
  { name: "Customers", href: "/dashboard/customers" },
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
              "flex h-[48px] grow items-center justify-center gap-2 rounded-md bg-gray-50 p-3 text-sm font-medium hover:bg-sky-100 hover:text-blue-600 md:flex-none md:justify-start md:p-2 md:px-3",
              {
                "bg-sky-100 text-blue-600": isActive,
              }
            )}
          >
            <span>{link.name}</span>
          </Link>
        );
      })}
    </>
  );
}
