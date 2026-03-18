import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  ChevronRight,
  Search,
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  Store,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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

const filterTabs: { label: string; value: OrderStatus | "ALL" }[] = [
  { label: "All Orders", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Shipped", value: "SHIPPED" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Cancelled", value: "CANCELLED" },
];

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function OrdersPage() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<OrderStatus | "ALL">("ALL");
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

  // Client-side filtering
  const filtered = orders.filter((order) => {
    const matchSearch =
      order.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      order.subOrders?.some((sub) =>
        sub.items?.some((item) =>
          item.productName.toLowerCase().includes(search.toLowerCase())
        )
      );
    const matchTab = activeTab === "ALL" || order.status === activeTab;
    return matchSearch && matchTab;
  });

  // Flatten sub-order items for display
  const getOrderItems = (order: Order) => {
    return (order.subOrders || []).flatMap((sub) =>
      (sub.items || []).map((item) => ({
        ...item,
        storeName: sub.store?.name || "Store",
      }))
    );
  };

  const getItemCount = (order: Order) => {
    return order.subOrders.reduce((sum, sub) => sum + sub.items.length, 0);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">My Orders</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Track and manage your orders
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-md mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          placeholder="Search by order number or product name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-2 mb-6 scrollbar-none">
        {filterTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              activeTab === tab.value
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center py-16">
          <Loader2 className="size-8 animate-spin text-primary mb-3" />
          <p className="text-sm text-muted-foreground">Loading orders...</p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="flex flex-col items-center py-16 text-center">
          <p className="text-sm text-destructive mb-3">{error}</p>
          <Button variant="outline" size="sm" onClick={fetchOrders}>Try Again</Button>
        </div>
      )}

      {/* Orders List */}
      {!loading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-muted mb-4">
            <ShoppingBag className="size-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold">No orders found</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm">
            {activeTab !== "ALL"
              ? `You don't have any ${activeTab.toLowerCase()} orders.`
              : "You haven't placed any orders yet."}
          </p>
          <Button size="sm" className="mt-4" asChild>
            <Link to="/products">Start Shopping</Link>
          </Button>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-4">
          {filtered.map((order) => {
            const config = statusConfig[order.status];
            const StatusIcon = config.icon;
            const items = getOrderItems(order);
            const itemCount = getItemCount(order);

            return (
              <Link key={order.id} to={`/orders/${order.id}`}>
                <Card className="group cursor-pointer transition-all hover:shadow-md">
                  <CardContent className="p-0">
                    {/* Order Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Package className="size-4 text-primary" />
                        <div>
                          <span className="text-sm font-semibold">
                            {order.orderNumber}
                          </span>
                          <span className="text-xs text-muted-foreground ml-2">
                            {formatDate(order.createdAt)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={`gap-1 text-[10px] ${config.color} border-0`}>
                          <StatusIcon className="size-3" />
                          {config.label}
                        </Badge>
                        <ChevronRight className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                    </div>

                    {/* Items Preview */}
                    <div className="p-4">
                      <div className="space-y-3">
                        {items.slice(0, 2).map((item) => (
                          <div key={item.id} className="flex items-center gap-3">
                            <div className="size-12 shrink-0 overflow-hidden rounded-lg bg-muted flex items-center justify-center">
                              <span className="text-sm font-bold text-muted-foreground/40">
                                {item.productName.charAt(0)}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                {item.productName}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Store className="size-3" />
                                <span>{item.storeName}</span>
                                <span>Qty: {item.quantity}</span>
                              </div>
                            </div>
                            <span className="text-sm font-semibold shrink-0">
                              {formatPrice(item.totalPrice)}
                            </span>
                          </div>
                        ))}

                        {items.length > 2 && (
                          <p className="text-xs text-primary font-medium">
                            + {items.length - 2} more{" "}
                            {items.length - 2 === 1 ? "item" : "items"}
                          </p>
                        )}
                      </div>

                      {/* Order Footer */}
                      <div className="flex items-center justify-between mt-4 pt-3 border-t">
                        <span className="text-xs text-muted-foreground">
                          {itemCount} {itemCount === 1 ? "item" : "items"}
                        </span>
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-muted-foreground">Total:</span>
                          <span className="text-base font-bold">
                            {formatPrice(order.totalAmount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
