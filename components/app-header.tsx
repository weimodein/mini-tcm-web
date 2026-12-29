"use client";

import { usePathname } from "next/navigation";
import { links } from "@/components/app-sidebar";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function AppHeader() {
  const pathname = usePathname();
  const current = links.find((link) => pathname.startsWith(link.href));

  return (
    <header className="flex h-16 items-center gap-3 border-b px-4">
      {/* Phones only. On desktop the toggle is in the sidebar. */}
      <SidebarTrigger className="md:hidden" />
      <p className="font-semibold">{current?.title}</p>
    </header>
  );
}
