import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, GraduationCap, Wallet, TrendingUp, Newspaper, Coins, LogOut } from "lucide-react";
import shree from "@/assets/shree-mascot.png";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";
import { useProfile } from "@/hooks/use-profile";
import { useAuth } from "@/hooks/use-auth";

const items = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Learn", url: "/learn", icon: GraduationCap },
  { title: "Tracker", url: "/tracker", icon: Wallet },
  { title: "Trade", url: "/trade", icon: TrendingUp },
  { title: "News", url: "/news", icon: Newspaper },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const path = useRouterState({ select: (r) => r.location.pathname });
  const { data: profile } = useProfile();
  const { signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-3">
        <Link to="/dashboard" className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="size-9 rounded-xl bg-card shadow-soft border border-border overflow-hidden flex items-center justify-center shrink-0">
            <img src={shree} alt="" className="size-full object-contain" />
          </div>
          {!collapsed && (
            <div className="leading-tight">
              <div className="font-bold text-base tracking-tight">GULLAK</div>
              <div className="text-[10px] text-muted-foreground -mt-0.5">finance, made friendly</div>
            </div>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Explore</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const active = path === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={active}>
                      <Link to={item.url} className="flex items-center gap-3">
                        <item.icon className="size-4" />
                        {!collapsed && <span>{item.title}</span>}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3 space-y-2">
        {!collapsed && (
          <div className="rounded-2xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground p-3 shadow-soft">
            <div className="flex items-center gap-2 text-xs font-medium opacity-90">
              <Coins className="size-3.5" /> Your coins
            </div>
            <div className="text-2xl font-bold mt-1">
              {(profile?.coins ?? 0).toLocaleString()}
            </div>
            <div className="text-[10px] opacity-80">Earn more by learning</div>
          </div>
        )}
        <button
          onClick={async () => { await signOut(); navigate({ to: "/login" }); }}
          className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1.5"
        >
          <LogOut className="size-3.5" />
          {!collapsed && <span>Log out</span>}
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}
