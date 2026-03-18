import { Link } from "react-router-dom";
import {
  ShoppingBag,
  ShoppingCart,
  Search,
  User,
  LogOut,
  Package,
  Heart,
  Store,
  ChevronDown,
  Shield,
  LayoutDashboard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Logo + Profile */}
        <div className="flex items-center gap-2 shrink-0">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShoppingBag className="size-4" />
            </div>
            <span className="hidden sm:inline">Marketplace</span>
          </Link>

          {/* Cart */}
          <Button variant="ghost" size="icon" className="relative ml-1" asChild>
            <Link to="/cart">
              <ShoppingCart className="size-4" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>
          </Button>

          {/* Profile Dropdown */}
          <div className="relative group ml-1">
            <Button variant="ghost" size="sm" className="gap-1.5">
              <div className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-primary">
                <User className="size-3.5" />
              </div>
              <span className="hidden md:inline text-sm">
                {user?.name || user?.email?.split("@")[0] || "Account"}
              </span>
              <ChevronDown className="size-3 text-muted-foreground" />
            </Button>

            {/* Dropdown Menu */}
            <div className="invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all absolute left-0 top-full pt-2 w-56">
              <div className="rounded-xl border bg-popover p-1.5 shadow-lg">
                <div className="px-3 py-2 border-b mb-1">
                  <p className="text-sm font-medium">{user?.name || "User"}</p>
                  <p className="text-xs text-muted-foreground">{user?.email}</p>
                </div>

                {/* Admin Panel Link */}
                {user?.roles?.includes("ADMIN") && (
                  <Link
                    to="/admin/dashboard"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-accent transition-colors"
                  >
                    <Shield className="size-4 text-red-500" />
                    Admin Panel
                  </Link>
                )}

                {/* Seller Dashboard Link */}
                {user?.roles?.includes("SELLER") && (
                  <Link
                    to="/seller/dashboard"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-accent transition-colors"
                  >
                    <LayoutDashboard className="size-4 text-purple-500" />
                    Seller Dashboard
                  </Link>
                )}

                <Link
                  to="/orders"
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-accent transition-colors"
                >
                  <Package className="size-4 text-muted-foreground" />
                  My Orders
                </Link>

                <Link
                  to="/wishlist"
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-accent transition-colors"
                >
                  <Heart className="size-4 text-muted-foreground" />
                  Wishlist
                </Link>

                {/* Show "Become a Seller" only if user is NOT already a seller */}
                {!user?.roles?.includes("SELLER") && (
                  <Link
                    to="/seller/apply"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-accent transition-colors"
                  >
                    <Store className="size-4 text-muted-foreground" />
                    Become a Seller
                  </Link>
                )}

                <div className="border-t mt-1 pt-1">
                  <button
                    onClick={logout}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                  >
                    <LogOut className="size-4" />
                    Sign out
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search Bar - Centered */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[40%] max-w-xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Search products, categories, stores..."
              className="pl-9 h-9 bg-muted/50 border-0 focus-visible:bg-background focus-visible:border-input"
            />
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1">
          {/* Wishlist */}
          <Button variant="ghost" size="icon" asChild>
            <Link to="/wishlist">
              <Heart className="size-4" />
            </Link>
          </Button>

        </div>
      </div>
    </header>
  );
}
