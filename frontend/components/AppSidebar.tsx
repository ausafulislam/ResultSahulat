'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import Icon from '@/lib/icons';

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: 'home' },
  { href: '/admin/announcements', label: 'Marquee', icon: 'megaphone' },
  { href: '/admin/subscribers', label: 'Subscribers', icon: 'smartphone' },
  { href: '/admin/notifications', label: 'Notifications', icon: 'bell' },
  { href: '/admin/activity', label: 'Activity Log', icon: 'history' },
];

export default function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link href="/admin/dashboard" className="flex items-center gap-2 px-2 py-1 no-underline" suppressHydrationWarning>
          <Image src="/logo.svg" alt="Logo" width={28} height={28} className="rounded-base border-2 border-border shrink-0" />
          <span className="text-sm font-heading text-foreground group-data-[collapsible=icon]:hidden">Admin</span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={active}>
                      <Link
                        href={item.href}
                        title={item.label}
                        suppressHydrationWarning
                        className={active ? 'bg-main text-main-foreground [&>svg]:text-main-foreground relative after:absolute after:left-0 after:top-1.5 after:bottom-1.5 after:w-[3px] after:bg-main-foreground after:rounded-r-full' : ''}
                      >
                        <Icon name={item.icon} />
                        <span className="group-data-[collapsible=icon]:hidden">{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              onClick={async () => {
                await fetch('/admin/api/logout', { method: 'POST' });
                window.location.href = '/admin';
              }}
            >
              <button className="flex items-center gap-2 w-full cursor-pointer" title="Sign Out" suppressHydrationWarning>
                <Icon name="x" />
                <span className="group-data-[collapsible=icon]:hidden">Sign Out</span>
              </button>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
