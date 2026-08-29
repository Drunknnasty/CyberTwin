"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Waypoints,
  Share2,
  FlaskConical,
  LogOut,
} from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/assets", label: "Assets", icon: Waypoints },
  { href: "/assets/graph", label: "Trust Graph", icon: Share2 },
  { href: "/scenarios", label: "Scenarios", icon: FlaskConical },
];

export function Sidebar({ orgName }: { orgName: string }) {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-60 shrink-0 flex-col border-r border-white/5 bg-graphite/50">
      <div className="flex h-16 items-center gap-2 border-b border-white/5 px-5 font-display text-base font-semibold">
        <span className="inline-block h-2 w-2 rounded-full bg-neon shadow-neon" />
        CyberTwin
      </div>
      <div className="px-5 py-3 text-xs uppercase tracking-wider text-muted-foreground">{orgName}</div>
      <nav className="flex-1 space-y-1 px-3">
        {links.map((link) => {
          const active = pathname === link.href || (link.href !== "/dashboard" && pathname?.startsWith(link.href));
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-neon/10 text-neon shadow-[inset_0_0_0_1px_rgba(61,224,255,0.25)]"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/5 p-3">
        <Button variant="ghost" size="sm" className="w-full justify-start gap-2.5" onClick={() => signOut({ callbackUrl: "/" })}>
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>
    </aside>
  );
}
