import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  ShoppingCart,
  IndianRupee,
  TrendingUp,
  ArrowRight,
  Clock,
  CheckCircle,
  Truck,
  Store,
  Loader2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getMyStore } from "@/api/store.api";
import { getSellerOrders } from "@/api/order.api";
import type { Store as StoreType } from "@/api/store.api";
import type { SellerSubOrder } from "@/api/order.api";

const statusConfig = {
  PENDING: { label: "Pending", icon: Clock, color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" },
  CONFIRMED: { label: "Confirmed", icon: CheckCircle, color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  SHIPPED: { label: "Shipped", icon: Truck, color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
  DELIVERED: { label: "Delivered", icon: CheckCircle, color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function SellerDashboard() {
  const [store, setStore] = useState<StoreType | null>(null);
  const [recentOrders, setRecentOrders] = useState<SellerSubOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [storeData, ordersData] = await Promise.all([
        getMyStore(),
        getSellerOrders({ limit: 5, sortBy: "createdAt", sortType: "desc" }),
      ]);
      setStore(storeData);
      setRecentOrders(ordersData.data);
    } catch {
      setError("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader2 className="size-8 animate-spin text-primary mb-3" />
        <p className="text-sm text-muted-foreground">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-sm text-destructive mb-3">{error}</p>
        <Button variant="outline" size="sm" onClick={fetchData}>Try Again</Button>
      </div>
    );
  }

  // Derive stats from real data
  const totalProducts = store?._count?.products ?? store?.products?.length ?? 0;
  const totalOrders = recentOrders.length; // from fetched page
  const totalRevenue = recentOrders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((sum, o) => sum + o.subTotal, 0);
  const pendingOrders = recentOrders.filter((o) => o.status === "PENDING").length;

  const stats = [
    {
      label: "Total Products",
      value: totalProducts.toString(),
      icon: Package,
      color: "text-blue-600 bg-blue-100 dark:bg-blue-900/30",
    },
    {
      label: "Recent Orders",
      value: totalOrders.toString(),
      icon: ShoppingCart,
      color: "text-purple-600 bg-purple-100 dark:bg-purple-900/30",
    },
    {
      label: "Revenue (Recent)",
      value: formatPrice(totalRevenue),
      icon: IndianRupee,
      color: "text-green-600 bg-green-100 dark:bg-green-900/30",
    },
    {
      label: "Pending Orders",
      value: pendingOrders.toString(),
      icon: Clock,
      color: "text-amber-600 bg-amber-100 dark:bg-amber-900/30",
    },
  ];

  // Top products from store data (if available)
  const topProducts = (store?.products || [])
    .sort((a, b) => b.price - a.price)
    .slice(0, 4);

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Welcome back! Here's your store overview.
          </p>
        </div>
        {store && (
          <div className="flex items-center gap-2 rounded-lg border px-3 py-1.5">
            <Store className="size-4 text-primary" />
            <span className="text-sm font-medium">{store.name}</span>
            <Badge variant="secondary" className="text-[10px]">{store.status}</Badge>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className={`flex size-9 items-center justify-center rounded-lg ${stat.color}`}>
                  <stat.icon className="size-4" />
                </div>
                <TrendingUp className="size-4 text-green-600" />
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_350px]">
        {/* Recent Orders */}
        <Card>
          <CardContent className="p-0">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <h3 className="text-sm font-semibold">Recent Orders</h3>
              <Button variant="ghost" size="sm" className="text-xs gap-1" asChild>
                <Link to="/seller/orders">
                  View all <ArrowRight className="size-3" />
                </Link>
              </Button>
            </div>

            {recentOrders.length === 0 ? (
              <div className="flex flex-col items-center py-8">
                <ShoppingCart className="size-8 text-muted-foreground/30 mb-2" />
                <p className="text-sm text-muted-foreground">No orders yet</p>
              </div>
            ) : (
              <div className="divide-y">
                {recentOrders.map((subOrder) => {
                  const config = statusConfig[subOrder.status as keyof typeof statusConfig];
                  if (!config) return null;
                  const StatusIcon = config.icon;

                  return (
                    <div key={subOrder.id} className="flex items-center justify-between px-4 py-3 hover:bg-muted/30 transition-colors">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{subOrder.order.orderNumber}</span>
                          <Badge className={`gap-0.5 text-[10px] ${config.color} border-0`}>
                            <StatusIcon className="size-2.5" />
                            {config.label}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                          <span>{subOrder.order.customer?.email || "Customer"}</span>
                          <span>{subOrder.items.length} items</span>
                          <span>{timeAgo(subOrder.createdAt)}</span>
                        </div>
                      </div>
                      <span className="text-sm font-bold shrink-0">
                        {formatPrice(subOrder.subTotal)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card>
          <CardContent className="p-0">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <h3 className="text-sm font-semibold">Your Products</h3>
              <Button variant="ghost" size="sm" className="text-xs gap-1" asChild>
                <Link to="/seller/products">
                  View all <ArrowRight className="size-3" />
                </Link>
              </Button>
            </div>

            {topProducts.length === 0 ? (
              <div className="flex flex-col items-center py-8">
                <Package className="size-8 text-muted-foreground/30 mb-2" />
                <p className="text-sm text-muted-foreground">No products yet</p>
                <Button variant="outline" size="sm" className="mt-2" asChild>
                  <Link to="/seller/products">Add Product</Link>
                </Button>
              </div>
            ) : (
              <div className="divide-y">
                {topProducts.map((product, i) => (
                  <div key={product.id} className="flex items-center gap-3 px-4 py-3">
                    <div className="flex size-7 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{product.name}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>Stock: {product.stock ?? 0}</span>
                        <Badge className={`text-[10px] border-0 ${product.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                          {product.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-green-600">
                      {formatPrice(product.price)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
