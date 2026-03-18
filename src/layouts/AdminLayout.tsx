import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Store,
  FolderTree,
  ShoppingCart,
  ChevronLeft,
  Menu,
  LogOut,
  ArrowLeft,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";

const sidebarLinks = [
  { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Users", path: "/admin/users", icon: Users },
  { label: "Stores", path: "/admin/stores", icon: Store },
  { label: "Categories", path: "/admin/categories", icon: FolderTree },
  { label: "Orders", path: "/admin/orders", icon: ShoppingCart },
];

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-svh">
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r bg-background transition-all duration-300 lg:relative lg:z-auto ${
          collapsed ? "w-16" : "w-60"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <div className="flex h-14 items-center justify-between border-b px-3">
          {!collapsed && (
            <Link to="/admin/dashboard" className="flex items-center gap-2 font-bold text-sm">
              <div className="flex size-7 items-center justify-center rounded-lg bg-red-600 text-white">
                <Shield className="size-3.5" />
              </div>
              Admin Panel
            </Link>
          )}
          {collapsed && (
            <div className="flex size-7 mx-auto items-center justify-center rounded-lg bg-red-600 text-white">
              <Shield className="size-3.5" />
            </div>
          )}
          <Button variant="ghost" size="icon-xs" className="hidden lg:flex" onClick={() => setCollapsed(!collapsed)}>
            <ChevronLeft className={`size-3.5 transition-transform ${collapsed ? "rotate-180" : ""}`} />
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto p-2 space-y-1">
          {sidebarLinks.map((link) => {
            const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? "bg-red-600/10 text-red-600" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                } ${collapsed ? "justify-center px-2" : ""}`}
                title={collapsed ? link.label : undefined}
              >
                <link.icon className="size-4 shrink-0" />
                {!collapsed && <span>{link.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="border-t p-2 space-y-1">
          <Link
            to="/"
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors ${collapsed ? "justify-center px-2" : ""}`}
          >
            <ArrowLeft className="size-4 shrink-0" />
            {!collapsed && <span>Back to Store</span>}
          </Link>
          <button
            onClick={logout}
            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors ${collapsed ? "justify-center px-2" : ""}`}
          >
            <LogOut className="size-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
          {!collapsed && (
            <div className="px-3 py-2">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-medium truncate">{user?.name || "Admin"}</p>
                <Badge className="bg-red-600 text-[9px] text-white border-0">ADMIN</Badge>
              </div>
              <p className="text-[10px] text-muted-foreground truncate">{user?.email}</p>
            </div>
          )}
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/95 backdrop-blur px-4">
          <Button variant="ghost" size="icon-sm" className="lg:hidden" onClick={() => setMobileOpen(true)}>
            <Menu className="size-4" />
          </Button>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-semibold capitalize">
              {location.pathname.split("/").pop()?.replace("-", " ") || "Dashboard"}
            </h1>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
