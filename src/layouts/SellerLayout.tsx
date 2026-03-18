import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Settings,
  Store,
  ChevronLeft,
  Menu,
  LogOut,
  ArrowLeft,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

const allSidebarLinks = [
  { label: "Dashboard", path: "/seller/dashboard", icon: LayoutDashboard, requiresSeller: true },
  { label: "Products", path: "/seller/products", icon: Package, requiresSeller: true },
  { label: "Orders", path: "/seller/orders", icon: ShoppingCart, requiresSeller: true },
  { label: "Store Settings", path: "/seller/settings", icon: Settings, requiresSeller: false },
];

export default function SellerLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  const isSeller = user?.roles?.includes("SELLER") ?? false;
  const sidebarLinks = allSidebarLinks.filter((l) => !l.requiresSeller || isSeller);

  return (
    <div className="flex min-h-svh">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r bg-background transition-all duration-300 lg:relative lg:z-auto ${
          collapsed ? "w-16" : "w-60"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        {/* Logo */}
        <div className="flex h-14 items-center justify-between border-b px-3">
          {!collapsed && (
            <Link to="/seller/dashboard" className="flex items-center gap-2 font-bold text-sm">
              <div className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Store className="size-3.5" />
              </div>
              Seller Hub
            </Link>
          )}
          {collapsed && (
            <div className="flex size-7 mx-auto items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Store className="size-3.5" />
            </div>
          )}
          <Button
            variant="ghost"
            size="icon-xs"
            className="hidden lg:flex"
            onClick={() => setCollapsed(!collapsed)}
          >
            <ChevronLeft className={`size-3.5 transition-transform ${collapsed ? "rotate-180" : ""}`} />
          </Button>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 overflow-y-auto p-2 space-y-1">
          {sidebarLinks.map((link) => {
            const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                } ${collapsed ? "justify-center px-2" : ""}`}
                title={collapsed ? link.label : undefined}
              >
                <link.icon className="size-4 shrink-0" />
                {!collapsed && <span>{link.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div className="border-t p-2 space-y-1">
          <Link
            to="/"
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors ${collapsed ? "justify-center px-2" : ""}`}
            title={collapsed ? "Back to Store" : undefined}
          >
            <ArrowLeft className="size-4 shrink-0" />
            {!collapsed && <span>Back to Store</span>}
          </Link>
          <button
            onClick={logout}
            className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors ${collapsed ? "justify-center px-2" : ""}`}
            title={collapsed ? "Logout" : undefined}
          >
            <LogOut className="size-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>

          {!collapsed && (
            <div className="px-3 py-2">
              <p className="text-xs font-medium truncate">{user?.name || "Seller"}</p>
              <p className="text-[10px] text-muted-foreground truncate">{user?.email}</p>
            </div>
          )}
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background/95 backdrop-blur px-4">
          <Button
            variant="ghost"
            size="icon-sm"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="size-4" />
          </Button>
          <h1 className="text-sm font-semibold capitalize">
            {location.pathname.split("/").pop()?.replace("-", " ") || "Dashboard"}
          </h1>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
          {!isSeller && (
            <div className="m-4 sm:m-6 flex items-start gap-3 rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-800 dark:bg-yellow-900/20">
              <Clock className="size-5 text-yellow-600 dark:text-yellow-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-yellow-800 dark:text-yellow-300">Store Pending Approval</p>
                <p className="text-xs text-yellow-700 dark:text-yellow-400 mt-0.5">
                  Your store application is under review. Once an admin approves it, you'll get full access to Products, Orders, and Dashboard. You can update your store info in Store Settings while you wait.
                </p>
              </div>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
