import { useState, useEffect, useCallback } from "react";
import {
  Search,
  ShoppingCart,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  Store,
  Loader2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getOrders } from "@/api/order.api";
import type { Order } from "@/api/order.api";

type OrderStatus = "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED";

const statusConfig: Record<OrderStatus, { label: string; icon: typeof Clock; color: string }> = {
  PENDING: { label: "Pending", icon: Clock, color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" },
  CONFIRMED: { label: "Confirmed", icon: CheckCircle, color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  SHIPPED: { label: "Shipped", icon: Truck, color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
  DELIVERED: { label: "Delivered", icon: CheckCircle, color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  CANCELLED: { label: "Cancelled", icon: XCircle, color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function AdminOrders() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getOrders({ limit: 50, sortBy: "createdAt", sortType: "desc" });
      setOrders(res.data);
    } catch {
      setError("Failed to load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filtered = orders.filter((o) => {
    const matchSearch =
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customerId.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "ALL" || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  // Stats
  const totalRevenue = orders.filter((o) => o.status !== "CANCELLED").reduce((sum, o) => sum + o.totalAmount, 0);
  const ordersByStatus = {
    pending: orders.filter((o) => o.status === "PENDING").length,
    shipped: orders.filter((o) => o.status === "SHIPPED").length,
    delivered: orders.filter((o) => o.status === "DELIVERED").length,
  };

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <div>
        <h1 className="text-xl font-bold">All Orders</h1>
        <p className="text-sm text-muted-foreground">Platform-wide order management</p>
      </div>

      {/* Quick Stats */}
      {!loading && !error && (
        <div className="grid grid-cols-4 gap-3">
          <Card>
            <CardContent className="p-3 text-center">
              <p className="text-lg font-bold">{orders.length}</p>
              <p className="text-[10px] text-muted-foreground">Total Orders</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <p className="text-lg font-bold text-yellow-600">{ordersByStatus.pending}</p>
              <p className="text-[10px] text-muted-foreground">Pending</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <p className="text-lg font-bold text-purple-600">{ordersByStatus.shipped}</p>
              <p className="text-[10px] text-muted-foreground">In Transit</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <p className="text-lg font-bold text-green-600">{formatPrice(totalRevenue)}</p>
              <p className="text-[10px] text-muted-foreground">Revenue</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search + Filter */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input placeholder="Search order number..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 h-9" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px] h-9 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Status</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="CONFIRMED">Confirmed</SelectItem>
            <SelectItem value="SHIPPED">Shipped</SelectItem>
            <SelectItem value="DELIVERED">Delivered</SelectItem>
            <SelectItem value="CANCELLED">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center py-12">
          <Loader2 className="size-8 animate-spin text-primary mb-3" />
          <p className="text-sm text-muted-foreground">Loading orders...</p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="flex flex-col items-center py-12 text-center">
          <p className="text-sm text-destructive mb-3">{error}</p>
          <Button variant="outline" size="sm" onClick={fetchOrders}>Try Again</Button>
        </div>
      )}

      {/* Orders Table */}
      {!loading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center py-12 text-center">
          <ShoppingCart className="size-10 text-muted-foreground/30 mb-3" />
          <p className="text-sm text-muted-foreground">No orders found</p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <Card>
          <CardContent className="p-0">
            <div className="hidden lg:grid grid-cols-[140px_1fr_120px_80px_100px_100px_80px] gap-3 items-center px-4 py-2.5 border-b bg-muted/30 text-xs font-semibold text-muted-foreground">
              <span>Order</span>
              <span>Customer</span>
              <span>Stores</span>
              <span>Items</span>
              <span>Total</span>
              <span>Status</span>
              <span>Payment</span>
            </div>
            <div className="divide-y">
              {filtered.map((order) => {
                const config = statusConfig[order.status];
                const StatusIcon = config.icon;
                const stores = order.subOrders.map((s) => s.store.name);
                const itemCount = order.subOrders.reduce((sum, s) => sum + s.items.length, 0);

                return (
                  <div key={order.id} className="grid grid-cols-[1fr_auto] lg:grid-cols-[140px_1fr_120px_80px_100px_100px_80px] gap-3 items-center px-4 py-3 hover:bg-muted/20 transition-colors">
                    <div>
                      <p className="text-sm font-semibold">{order.orderNumber}</p>
                      <p className="text-[10px] text-muted-foreground">{formatDate(order.createdAt)}</p>
                    </div>

                    {/* Mobile status */}
                    <div className="flex items-center gap-1.5 lg:hidden">
                      <Badge className={`gap-0.5 text-[10px] ${config.color} border-0`}>
                        <StatusIcon className="size-2.5" />
                        {config.label}
                      </Badge>
                      <span className="text-sm font-bold">{formatPrice(order.totalAmount)}</span>
                    </div>

                    {/* Desktop columns */}
                    <div className="hidden lg:block min-w-0">
                      <p className="text-sm truncate">{order.customerId.slice(0, 8)}...</p>
                    </div>
                    <div className="hidden lg:flex flex-wrap gap-1">
                      {stores.slice(0, 2).map((store) => (
                        <Badge key={store} variant="secondary" className="text-[9px] gap-0.5">
                          <Store className="size-2.5" />
                          {store}
                        </Badge>
                      ))}
                      {stores.length > 2 && (
                        <Badge variant="secondary" className="text-[9px]">+{stores.length - 2}</Badge>
                      )}
                    </div>
                    <span className="hidden lg:block text-sm">{itemCount}</span>
                    <span className="hidden lg:block text-sm font-bold">{formatPrice(order.totalAmount)}</span>
                    <Badge className={`hidden lg:inline-flex gap-0.5 text-[10px] ${config.color} border-0`}>
                      <StatusIcon className="size-2.5" />
                      {config.label}
                    </Badge>
                    <Badge
                      variant="secondary"
                      className={`hidden lg:inline-flex text-[9px] ${
                        order.payment?.status === "REFUNDED"
                          ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30"
                          : ""
                      }`}
                    >
                      {order.payment?.status || "N/A"}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
