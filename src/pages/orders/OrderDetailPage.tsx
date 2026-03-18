import { useState, useEffect, useCallback } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  MapPin,
  Store,
  Truck,
  Clock,
  CheckCircle,
  XCircle,
  CreditCard,
  Star,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getOrderById, cancelOrder } from "@/api/order.api";
import type { Order } from "@/api/order.api";

type SubOrderStatus = "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED";

const statusConfig: Record<SubOrderStatus, { label: string; icon: typeof Clock; color: string }> = {
  PENDING: { label: "Pending", icon: Clock, color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400" },
  CONFIRMED: { label: "Confirmed", icon: CheckCircle, color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  SHIPPED: { label: "Shipped", icon: Truck, color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" },
  DELIVERED: { label: "Delivered", icon: CheckCircle, color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  CANCELLED: { label: "Cancelled", icon: XCircle, color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
};

const statusSteps: SubOrderStatus[] = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"];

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
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStepIndex(status: SubOrderStatus) {
  if (status === "CANCELLED") return -1;
  return statusSteps.indexOf(status);
}

function StatusTimeline({ status }: { status: SubOrderStatus }) {
  const currentIndex = getStepIndex(status);

  if (status === "CANCELLED") {
    return (
      <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 dark:bg-red-950/30">
        <XCircle className="size-4 text-red-600" />
        <span className="text-sm text-red-600 font-medium">Order Cancelled</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-0">
      {statusSteps.map((step, index) => {
        const isCompleted = index <= currentIndex;
        const isCurrent = index === currentIndex;
        const config = statusConfig[step];
        const StepIcon = config.icon;

        return (
          <div key={step} className="flex items-center flex-1">
            <div className="flex flex-col items-center gap-1">
              <div
                className={`flex size-8 items-center justify-center rounded-full transition-all ${
                  isCompleted
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                } ${isCurrent ? "ring-4 ring-primary/20" : ""}`}
              >
                <StepIcon className="size-3.5" />
              </div>
              <span
                className={`text-[10px] font-medium ${
                  isCompleted ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {config.label}
              </span>
            </div>
            {index < statusSteps.length - 1 && (
              <div
                className={`h-0.5 flex-1 mx-1 rounded-full ${
                  index < currentIndex ? "bg-primary" : "bg-muted"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const fetchOrder = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const data = await getOrderById(id);
      setOrder(data);
    } catch {
      setError("Failed to load order details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const handleCancel = async () => {
    if (!order) return;
    const reason = prompt("Please enter cancellation reason:");
    if (!reason) return;

    setCancelling(true);
    try {
      const updated = await cancelOrder(order.id, reason);
      setOrder(updated);
    } catch {
      alert("Failed to cancel order. Only PENDING orders can be cancelled.");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <Loader2 className="size-8 animate-spin text-primary mb-3" />
        <p className="text-sm text-muted-foreground">Loading order details...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-sm text-destructive mb-3">{error || "Order not found."}</p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchOrder}>Try Again</Button>
          <Button variant="outline" size="sm" onClick={() => navigate("/orders")}>Back to Orders</Button>
        </div>
      </div>
    );
  }

  const addr = order.shippingAddress;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-6">
      {/* Back */}
      <Button variant="ghost" size="sm" className="mb-4" asChild>
        <Link to="/orders">
          <ArrowLeft className="size-3.5 mr-1.5" />
          Back to Orders
        </Link>
      </Button>

      {/* Order Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Package className="size-5 text-primary" />
            <h1 className="text-xl font-bold">{order.orderNumber}</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold">{formatPrice(order.totalAmount)}</p>
          <Badge
            className={`${statusConfig[order.status].color} border-0 mt-1`}
          >
            {statusConfig[order.status].label}
          </Badge>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        {/* Main Content */}
        <div className="space-y-4">
          {/* Cancel Order Button (order level — only for PENDING) */}
          {order.status === "PENDING" && (
            <Button
              variant="outline"
              size="sm"
              className="text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={handleCancel}
              disabled={cancelling}
            >
              {cancelling ? (
                <>
                  <Loader2 className="size-3 animate-spin mr-1.5" />
                  Cancelling...
                </>
              ) : (
                <>
                  <XCircle className="size-3.5 mr-1.5" />
                  Cancel Order
                </>
              )}
            </Button>
          )}

          {order.cancelReason && (
            <div className="rounded-lg bg-red-50 dark:bg-red-950/30 p-3">
              <p className="text-sm text-red-600 font-medium">Cancellation Reason:</p>
              <p className="text-sm text-red-600/80">{order.cancelReason}</p>
            </div>
          )}

          {/* Sub-Orders */}
          {order.subOrders.map((subOrder) => {
            const config = statusConfig[subOrder.status];
            const StatusIcon = config.icon;

            return (
              <Card key={subOrder.id}>
                <CardContent className="p-0">
                  {/* Sub-Order Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 bg-muted/30">
                    <div className="flex items-center gap-2">
                      <Store className="size-4 text-primary" />
                      <Link
                        to={`/stores/${subOrder.store.slug}`}
                        className="text-sm font-semibold hover:text-primary transition-colors"
                      >
                        {subOrder.store.name}
                      </Link>
                    </div>
                    <Badge className={`gap-1 text-[10px] ${config.color} border-0`}>
                      <StatusIcon className="size-3" />
                      {config.label}
                    </Badge>
                  </div>

                  <div className="p-4 space-y-4">
                    {/* Status Timeline */}
                    <StatusTimeline status={subOrder.status} />

                    {/* Items */}
                    <div className="divide-y">
                      {subOrder.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                          <Link
                            to={`/products/${item.productId}`}
                            className="size-14 shrink-0 overflow-hidden rounded-lg bg-muted flex items-center justify-center"
                          >
                            <span className="text-lg font-bold text-muted-foreground/40">
                              {item.productName.charAt(0)}
                            </span>
                          </Link>
                          <div className="flex-1 min-w-0">
                            <Link
                              to={`/products/${item.productId}`}
                              className="text-sm font-medium truncate block hover:text-primary transition-colors"
                            >
                              {item.productName}
                            </Link>
                            <p className="text-xs text-muted-foreground">
                              Qty: {item.quantity} x {formatPrice(item.productPrice)}
                            </p>
                          </div>
                          <span className="text-sm font-bold shrink-0">
                            {formatPrice(item.total)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Sub-Order Footer */}
                    <div className="flex items-center justify-between pt-3 border-t">
                      <span className="text-xs text-muted-foreground">Subtotal</span>
                      <span className="text-sm font-bold">
                        {formatPrice(subOrder.subTotal)}
                      </span>
                    </div>

                    {/* Review CTA for delivered items */}
                    {subOrder.status === "DELIVERED" && subOrder.items[0] && (
                      <Button variant="outline" size="sm" className="w-full gap-1.5" asChild>
                        <Link to={`/products/${subOrder.items[0].productId}`}>
                          <Star className="size-3.5" />
                          Write a Review
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Delivery Address */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="size-4 text-primary" />
                <h3 className="text-sm font-semibold">Delivery Address</h3>
              </div>
              <div className="text-sm text-muted-foreground space-y-0.5">
                {addr.fullName && <p className="font-medium text-foreground">{addr.fullName}</p>}
                {addr.addressLine1 && <p>{addr.addressLine1}</p>}
                {addr.addressLine2 && <p>{addr.addressLine2}</p>}
                <p>
                  {[addr.city, addr.state, addr.postalCode].filter(Boolean).join(", ")}
                </p>
                {addr.phone && (
                  <p className="text-xs pt-1">{addr.phone}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Payment Info */}
          {order.payment && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <CreditCard className="size-4 text-primary" />
                  <h3 className="text-sm font-semibold">Payment Details</h3>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Status</span>
                    <Badge variant="secondary" className="text-[10px]">
                      {order.payment.status}
                    </Badge>
                  </div>
                  {order.payment.razorpayPaymentId && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Payment ID</span>
                      <span className="text-xs font-mono">{order.payment.razorpayPaymentId}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Price Summary */}
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold mb-3">Price Summary</h3>
              <div className="space-y-2">
                {order.subOrders.map((sub) => (
                  <div key={sub.id} className="flex justify-between text-sm">
                    <span className="text-muted-foreground text-xs">{sub.store.name}</span>
                    <span className="text-xs">{formatPrice(sub.subTotal)}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="text-green-600 text-xs">FREE</span>
                </div>
                <div className="border-t pt-2 flex justify-between">
                  <span className="font-bold">Total</span>
                  <span className="font-bold">{formatPrice(order.totalAmount)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Need Help */}
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold mb-2">Need Help?</h3>
              <p className="text-xs text-muted-foreground mb-3">
                Having issues with your order? We're here to help.
              </p>
              <Button variant="outline" size="sm" className="w-full">
                Contact Support
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
