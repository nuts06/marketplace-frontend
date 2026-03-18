import { Navigate, Outlet } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function AuthLayout() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex flex-col justify-between bg-primary p-10 text-primary-foreground">
        <div className="flex items-center gap-2 text-lg font-bold">
          <ShoppingBag className="size-6" />
          <span>Marketplace</span>
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl font-bold leading-tight">
            Start your business journey with us
          </h1>
          <p className="text-primary-foreground/70 text-lg">
            Join thousands of sellers and millions of customers on India's
            fastest growing marketplace platform.
          </p>
        </div>

        <p className="text-sm text-primary-foreground/50">
          &copy; {new Date().getFullYear()} Marketplace. All rights reserved.
        </p>
      </div>

      {/* Right Side - Form */}
      <div className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 text-lg font-bold mb-8 lg:hidden">
            <ShoppingBag className="size-6" />
            <span>Marketplace</span>
          </div>

          <Outlet />
        </div>
      </div>
    </div>
  );
}
