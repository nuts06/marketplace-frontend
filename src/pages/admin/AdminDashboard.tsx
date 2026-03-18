import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Store,
  ShoppingCart,
  IndianRupee,
  TrendingUp,
  ArrowRight,
  CheckCircle,
  XCircle,
  Loader2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getUsers } from "@/api/user.api";
import { getStores, updateStoreStatus } from "@/api/store.api";
import { getOrders } from "@/api/order.api";
import type { Store as StoreType } from "@/api/store.api";
import type { Order } from "@/api/order.api";

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  CONFIRMED: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  SHIPPED: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  DELIVERED: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  CANCELLED: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);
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

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalUsers, setTotalUsers] = useState(0);
  const [activeStores, setActiveStores] = useState(0);
  const [pendingStores, setPendingStores] = useState<StoreType[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [usersRes, activeStoresRes, pendingStoresRes, ordersRes] = await Promise.all([
        getUsers({ limit: 1 }),
        getStores({ limit: 1, status: "ACTIVE" }),
        getStores({ limit: 5, status: "PENDING" }),
        getOrders({ limit: 5, sortBy: "createdAt", sortType: "desc" }),
      ]);

      setTotalUsers(usersRes.meta.totalCount);
      setActiveStores(activeStoresRes.meta.totalCount);
      setPendingStores(pendingStoresRes.data);
      setRecentOrders(ordersRes.data);
      setTotalOrders(ordersRes.meta.totalCount);

      const revenue = ordersRes.data
        .filter((o) => o.status !== "CANCELLED")
        .reduce((sum, o) => sum + o.totalAmount, 0);
      setTotalRevenue(revenue);
    } catch {
      setError("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleApprove = async (storeId: string) => {
    setApprovingId(storeId);
    try {
      await updateStoreStatus(storeId, { status: "ACTIVE" });
      setPendingStores((prev) => prev.filter((s) => s.id !== storeId));
      setActiveStores((prev) => prev + 1);
    } catch {
      alert("Failed to approve store.");
    } finally {
      setApprovingId(null);
    }
  };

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

  const stats = [
    { label: "Total Users", value: totalUsers.toLocaleString(), icon: Users, color: "text-blue-600 bg-blue-100 dark:bg-blue-900/30" },
    { label: "Active Stores", value: activeStores.toLocaleString(), icon: Store, color: "text-purple-600 bg-purple-100 dark:bg-purple-900/30" },
    { label: "Total Orders", value: totalOrders.toLocaleString(), icon: ShoppingCart, color: "text-green-600 bg-green-100 dark:bg-green-900/30" },
    { label: "Revenue (Recent)", value: formatPrice(totalRevenue), icon: IndianRupee, color: "text-amber-600 bg-amber-100 dark:bg-amber-900/30" },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Platform overview and management</p>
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

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Pending Store Approvals */}
        <Card>
          <CardContent className="p-0">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold">Pending Store Approvals</h3>
                {pendingStores.length > 0 && (
                  <Badge className="bg-yellow-100 text-yellow-700 border-0 text-[10px]">{pendingStores.length}</Badge>
                )}
              </div>
              <Button variant="ghost" size="sm" className="text-xs gap-1" asChild>
                <Link to="/admin/stores">View all <ArrowRight className="size-3" /></Link>
              </Button>
            </div>

            {pendingStores.length === 0 ? (
              <div className="flex flex-col items-center py-8">
                <CheckCircle className="size-8 text-green-500/30 mb-2" />
                <p className="text-sm text-muted-foreground">No pending approvals</p>
              </div>
            ) : (
              <div className="divide-y">
                {pendingStores.map((store) => (
                  <div key={store.id} className="flex items-center justify-between px-4 py-3">
                    <div>
                      <p className="text-sm font-medium">{store.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {store.owner?.email || "N/A"} &middot; {timeAgo(store.createdAt)}
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <Button
                        size="xs"
                        className="h-7 text-[11px] gap-1 bg-green-600 hover:bg-green-700"
                        onClick={() => handleApprove(store.id)}
                        disabled={approvingId === store.id}
                      >
                        {approvingId === store.id ? (
                          <Loader2 className="size-3 animate-spin" />
                        ) : (
                          <CheckCircle className="size-3" />
                        )}
                        Approve
                      </Button>
                      <Button size="xs" variant="destructive" className="h-7 text-[11px] gap-1" asChild>
                        <Link to="/admin/stores">
                          <XCircle className="size-3" /> Review
                        </Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card>
          <CardContent className="p-0">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <h3 className="text-sm font-semibold">Recent Orders</h3>
              <Button variant="ghost" size="sm" className="text-xs gap-1" asChild>
                <Link to="/admin/orders">View all <ArrowRight className="size-3" /></Link>
              </Button>
            </div>

            {recentOrders.length === 0 ? (
              <div className="flex flex-col items-center py-8">
                <ShoppingCart className="size-8 text-muted-foreground/30 mb-2" />
                <p className="text-sm text-muted-foreground">No orders yet</p>
              </div>
            ) : (
              <div className="divide-y">
                {recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between px-4 py-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{order.orderNumber}</span>
                        <Badge className={`text-[10px] ${statusColors[order.status]} border-0`}>{order.status}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{timeAgo(order.createdAt)}</p>
                    </div>
                    <span className="text-sm font-bold">{formatPrice(order.totalAmount)}</span>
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
