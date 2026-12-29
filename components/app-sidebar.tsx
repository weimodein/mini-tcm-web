"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Box,
  ClipboardCheck,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export const links = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Components", href: "/components", icon: Box },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { state, toggleSidebar } = useSidebar();
  const collapsed = state === "collapsed";
  const toggleLabel = collapsed ? "Expand sidebar" : "Collapse sidebar";
  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <Sidebar collapsible="icon" className="overflow-hidden">
      <SidebarHeader className="h-16 flex-row items-center gap-3 border-b px-4">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <ClipboardCheck className="size-4" aria-hidden="true" />
        </span>
        <span className="text-lg font-bold whitespace-nowrap group-data-[collapsible=icon]:hidden">
          Mini TCM
        </span>
      </SidebarHeader>

      {/* One button for both states, so keyboard focus stays on it.
          Open: right of the top row. Closed: below the logo. */}
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label={toggleLabel}
              onClick={toggleSidebar}
              className="absolute top-3.5 left-[calc(var(--sidebar-width)-3.0625rem)] transition-none text-muted-foreground group-data-[collapsible=icon]:top-19 group-data-[collapsible=icon]:left-3 group-data-[collapsible=icon]:size-10 max-md:hidden"
            />
          }
        >
          <ToggleIcon className="size-4.5" aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent side="right" hidden={!collapsed}>
          {toggleLabel}
        </TooltipContent>
      </Tooltip>

      <SidebarContent className="group-data-[collapsible=icon]:pt-11">
        <SidebarGroup className="p-3">
          <SidebarMenu className="gap-1">
            {links.map((link) => (
              <SidebarMenuItem key={link.href}>
                <SidebarMenuButton
                  isActive={pathname.startsWith(link.href)}
                  tooltip={link.title}
                  render={<Link href={link.href} />}
                  className="h-10 gap-3 rounded-lg px-3 group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:[&>span]:sr-only text-muted-foreground data-active:bg-primary data-active:text-primary-foreground data-active:hover:bg-primary data-active:hover:text-primary-foreground data-active:active:bg-primary data-active:active:text-primary-foreground [&_svg]:size-4.5"
                >
                  <link.icon aria-hidden="true" />
                  <span>{link.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
