import SideNav from "@/app/ui/dashboard/sidenav";

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col bg-[#0f1115] text-neutral-100 md:flex-row">
      <div className="w-full shrink-0 md:w-60">
        <SideNav />
      </div>
      <div className="min-w-0 grow p-5 md:p-8">{children}</div>
    </div>
  );
}
