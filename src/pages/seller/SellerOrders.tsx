import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  Package,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getSellerOrders, updateSubOrderStatus } from "@/api/order.api";
import type { SellerSubOrder } from "@/api/order.api";

type OrderStatus = "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED";

const statusConfig: Record<OrderStatus, { label: string; icon: typeof Clock; color: string }> = {
  PENDING: { label: "Pending", icon: Clock, color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" },
  CONFIRMED: { label: "Confirmed", icon: CheckCircle, color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  SHIPPED: { label: "Shipped", icon: Truck, color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
  DELIVERED: { label: "Delivered", icon: CheckCircle, color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  CANCELLED: { label: "Cancelled", icon: XCircle, color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
};

const nextStatus: Partial<Record<OrderStatus, "CONFIRMED" | "SHIPPED" | "DELIVERED">> = {
  PENDING: "CONFIRMED",
  CONFIRMED: "SHIPPED",
  SHIPPED: "DELIVERED",
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function SellerOrders() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // API state
  const [subOrders, setSubOrders] = useState<SellerSubOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getSellerOrders({ limit: 50, sortBy: "createdAt", sortType: "desc" });
      setSubOrders(res.data);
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
  const filtered = subOrders.filter((o) => {
    const matchSearch =
      o.order.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      (o.order.customer?.email || "").toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "ALL" || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleUpdateStatus = async (subOrderId: string, status: OrderStatus) => {
    const next = nextStatus[status];
    if (!next) return;

    setUpdatingId(subOrderId);
    try {
      await updateSubOrderStatus(subOrderId, next);
      await fetchOrders(); // Refresh list
    } catch {
      alert("Failed to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingCount = subOrders.filter((o) => o.status === "PENDING").length;

  return (
    <div className="p-4 sm:p-6 space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold">Orders</h1>
        <p className="text-sm text-muted-foreground">
          Manage incoming orders from customers
          {pendingCount > 0 && (
            <Badge className="ml-2 bg-yellow-100 text-yellow-700 border-0 text-[10px]">
              {pendingCount} pending
            </Badge>
          )}
        </p>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by order number or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9"
          />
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

      {/* Orders */}
      {!loading && !error && filtered.length === 0 && (
        <div className="flex flex-col items-center py-12 text-center">
          <Package className="size-10 text-muted-foreground/30 mb-3" />
          <p className="text-sm text-muted-foreground">No orders found</p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-3">
          {filtered.map((subOrder) => {
            const config = statusConfig[subOrder.status];
            const StatusIcon = config.icon;
            const isExpanded = expandedOrder === subOrder.id;
            const canUpdate = !!nextStatus[subOrder.status];
            const isUpdating = updatingId === subOrder.id;

            return (
              <Card key={subOrder.id}>
                <CardContent className="p-0">
                  {/* Order Header */}
                  <button
                    className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-muted/20 transition-colors"
                    onClick={() => setExpandedOrder(isExpanded ? null : subOrder.id)}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold">{subOrder.order.orderNumber}</span>
                          <Badge className={`gap-0.5 text-[10px] ${config.color} border-0`}>
                            <StatusIcon className="size-2.5" />
                            {config.label}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                          <span>{subOrder.order.customer?.email || "Customer"}</span>
                          <span>{subOrder.items.length} items</span>
                          <span>{formatDate(subOrder.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold">{formatPrice(subOrder.subTotal)}</span>
                      <ChevronDown className={`size-4 text-muted-foreground transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                    </div>
                  </button>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="border-t px-4 py-4 space-y-4">
                      {/* Items */}
                      <div className="space-y-2">
                        {subOrder.items.map((item) => (
                          <div key={item.id} className="flex items-center gap-3">
                            <div className="size-10 shrink-0 overflow-hidden rounded-lg bg-muted flex items-center justify-center">
                              <span className="text-sm font-bold text-muted-foreground/40">
                                {item.productName.charAt(0)}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{item.productName}</p>
                              <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                            </div>
                            <span className="text-sm font-semibold">{formatPrice(item.total)}</span>
                          </div>
                        ))}
                      </div>

                      {/* Address */}
                      {subOrder.order.shippingAddress && (
                        <div className="rounded-lg bg-muted/50 p-3">
                          <p className="text-xs font-semibold mb-1">Delivery Address</p>
                          <p className="text-xs text-muted-foreground">
                            {[
                              subOrder.order.shippingAddress.fullName,
                              subOrder.order.shippingAddress.addressLine1,
                              subOrder.order.shippingAddress.city,
                              subOrder.order.shippingAddress.state,
                              subOrder.order.shippingAddress.postalCode,
                            ].filter(Boolean).join(", ")}
                          </p>
                        </div>
                      )}

                      {/* Action */}
                      {canUpdate && (
                        <Button
                          size="sm"
                          className="w-full"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUpdateStatus(subOrder.id, subOrder.status);
                          }}
                          disabled={isUpdating}
                        >
                          {isUpdating ? (
                            <>
                              <Loader2 className="size-3 animate-spin mr-1.5" />
                              Updating...
                            </>
                          ) : (
                            `Mark as ${statusConfig[nextStatus[subOrder.status]!].label}`
                          )}
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
