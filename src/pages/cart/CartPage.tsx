import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Tag,
  ShieldCheck,
  Truck,
  Store,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart as clearCartAPI,
} from "@/api/cart.api";
import type { CartItem } from "@/api/cart.api";
import { useCart } from "@/context/CartContext";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export default function CartPage() {
  const { refreshCart } = useCart();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState("");

  const fetchCart = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getCart();
      setCartItems(data.items);
    } catch {
      setError("Failed to load cart.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const handleQuantityChange = async (item: CartItem, newQuantity: number) => {
    const qty = Math.max(1, Math.min(item.product.stock, newQuantity));
    if (qty === item.quantity) return;

    setUpdatingId(item.id);
    try {
      await updateCartItem(item.id, qty);
      await fetchCart();
      await refreshCart();
    } catch {
      // Could show error toast
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemoveItem = async (cartItemId: string) => {
    setUpdatingId(cartItemId);
    try {
      await removeCartItem(cartItemId);
      await fetchCart();
      await refreshCart();
    } catch {
      // Could show error toast
    } finally {
      setUpdatingId(null);
    }
  };

  const handleClearCart = async () => {
    setClearing(true);
    try {
      await clearCartAPI();
      setCartItems([]);
      await refreshCart();
    } catch {
      // Could show error toast
    } finally {
      setClearing(false);
    }
  };

  const handleApplyCoupon = () => {
    setCouponError("");
    if (!couponCode.trim()) {
      setCouponError("Please enter a coupon code");
      return;
    }
    // TODO: API call to validate coupon
    if (couponCode.toUpperCase() === "SAVE10") {
      setCouponApplied(true);
      setCouponError("");
    } else {
      setCouponError("Invalid coupon code");
      setCouponApplied(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode("");
    setCouponApplied(false);
    setCouponError("");
  };

  // --- Calculations ---
  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const couponDiscount = couponApplied ? Math.round(subtotal * 0.1) : 0;
  const deliveryFee = 0;
  const totalAmount = subtotal - couponDiscount + deliveryFee;
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  // Group items by store
  const itemsByStore = cartItems.reduce<Record<string, CartItem[]>>((acc, item) => {
    const storeName = item.product.store?.name || "Unknown Store";
    if (!acc[storeName]) acc[storeName] = [];
    acc[storeName].push(item);
    return acc;
  }, {});

  // --- Loading ---
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <Loader2 className="size-8 animate-spin text-primary mb-3" />
        <p className="text-sm text-muted-foreground">Loading cart...</p>
      </div>
    );
  }

  // --- Error ---
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <p className="text-sm text-destructive mb-3">{error}</p>
        <Button variant="outline" size="sm" onClick={fetchCart}>Try Again</Button>
      </div>
    );
  }

  // --- Empty Cart ---
  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="flex size-20 items-center justify-center rounded-full bg-muted mb-6">
            <ShoppingBag className="size-10 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Your cart is empty</h1>
          <p className="text-muted-foreground mb-6 max-w-sm">
            Looks like you haven't added anything to your cart yet. Explore our products and find something you love!
          </p>
          <Button size="lg" asChild>
            <Link to="/products">
              <ArrowLeft className="mr-2 size-4" />
              Continue Shopping
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Shopping Cart</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={handleClearCart}
          disabled={clearing}
        >
          {clearing ? (
            <Loader2 className="size-3.5 mr-1.5 animate-spin" />
          ) : (
            <Trash2 className="size-3.5 mr-1.5" />
          )}
          Clear Cart
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* Cart Items — Grouped by Store */}
        <div className="space-y-4">
          {Object.entries(itemsByStore).map(([storeName, items]) => (
            <Card key={storeName}>
              <CardContent className="p-0">
                {/* Store Header */}
                <div className="flex items-center gap-2 border-b px-4 py-3 bg-muted/30">
                  <Store className="size-4 text-primary" />
                  <span className="text-sm font-semibold">{storeName}</span>
                  <Badge variant="secondary" className="text-[10px] ml-auto">
                    {items.length} {items.length === 1 ? "item" : "items"}
                  </Badge>
                </div>

                {/* Items */}
                <div className="divide-y">
                  {items.map((item) => {
                    const isUpdating = updatingId === item.id;
                    return (
                      <div key={item.id} className={`flex gap-4 p-4 ${isUpdating ? "opacity-50 pointer-events-none" : ""}`}>
                        {/* Image placeholder */}
                        <Link
                          to={`/products/${item.productId}`}
                          className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-muted flex items-center justify-center sm:size-28"
                        >
                          <span className="text-2xl font-bold text-muted-foreground/30">
                            {item.product.name.charAt(0)}
                          </span>
                        </Link>

                        {/* Details */}
                        <div className="flex flex-1 flex-col justify-between min-w-0">
                          <div>
                            <Link
                              to={`/products/${item.productId}`}
                              className="text-sm font-medium leading-tight line-clamp-2 hover:text-primary transition-colors sm:text-base"
                            >
                              {item.product.name}
                            </Link>

                            <div className="flex items-center gap-2 mt-1.5">
                              <span className="text-base font-bold">
                                {formatPrice(item.product.price)}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between mt-3">
                            {/* Quantity Selector */}
                            <div className="flex items-center border rounded-lg">
                              <Button
                                variant="ghost"
                                size="icon-xs"
                                onClick={() => handleQuantityChange(item, item.quantity - 1)}
                                disabled={item.quantity <= 1 || isUpdating}
                              >
                                <Minus className="size-3" />
                              </Button>
                              <span className="w-8 text-center text-sm font-semibold">
                                {item.quantity}
                              </span>
                              <Button
                                variant="ghost"
                                size="icon-xs"
                                onClick={() => handleQuantityChange(item, item.quantity + 1)}
                                disabled={item.quantity >= item.product.stock || isUpdating}
                              >
                                <Plus className="size-3" />
                              </Button>
                            </div>

                            <div className="flex items-center gap-3">
                              <span className="text-sm font-bold hidden sm:block">
                                {formatPrice(item.product.price * item.quantity)}
                              </span>

                              <Button
                                variant="ghost"
                                size="icon-xs"
                                className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                onClick={() => handleRemoveItem(item.id)}
                                disabled={isUpdating}
                              >
                                {isUpdating ? (
                                  <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="size-3.5" />
                                )}
                              </Button>
                            </div>
                          </div>

                          {/* Low Stock Warning */}
                          {item.product.stock <= 5 && item.product.stock > 0 && (
                            <p className="text-[11px] text-orange-600 mt-1.5">
                              Only {item.product.stock} left in stock — order soon!
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}

          <Button variant="ghost" size="sm" asChild>
            <Link to="/products">
              <ArrowLeft className="size-3.5 mr-1.5" />
              Continue Shopping
            </Link>
          </Button>
        </div>

        {/* Order Summary Sidebar */}
        <div className="space-y-4">
          {/* Coupon Code */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Tag className="size-4 text-primary" />
                <h3 className="text-sm font-semibold">Apply Coupon</h3>
              </div>

              {couponApplied ? (
                <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-3 py-2 dark:border-green-900 dark:bg-green-950">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-green-600 text-[10px]">SAVE10</Badge>
                    <span className="text-xs text-green-700 dark:text-green-400">
                      10% discount applied
                    </span>
                  </div>
                  <button
                    onClick={handleRemoveCoupon}
                    className="text-xs text-red-500 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter coupon code"
                    value={couponCode}
                    onChange={(e) => {
                      setCouponCode(e.target.value.toUpperCase());
                      setCouponError("");
                    }}
                    className="text-xs uppercase"
                  />
                  <Button size="sm" variant="outline" onClick={handleApplyCoupon}>
                    Apply
                  </Button>
                </div>
              )}

              {couponError && (
                <p className="text-xs text-destructive mt-2">{couponError}</p>
              )}

              <p className="text-[10px] text-muted-foreground mt-2">
                Try: SAVE10 for 10% off
              </p>
            </CardContent>
          </Card>

          {/* Price Breakdown */}
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold mb-4">Order Summary</h3>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Subtotal ({totalItems} {totalItems === 1 ? "item" : "items"})
                  </span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                {couponApplied && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Coupon (SAVE10)</span>
                    <span className="text-green-600">- {formatPrice(couponDiscount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery Fee</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span className="text-green-600">FREE</span>
                    ) : (
                      formatPrice(deliveryFee)
                    )}
                  </span>
                </div>

                <div className="border-t pt-3 flex justify-between">
                  <span className="font-bold">Total Amount</span>
                  <span className="font-bold text-lg">{formatPrice(totalAmount)}</span>
                </div>

                {couponDiscount > 0 && (
                  <p className="text-xs text-green-600 font-medium">
                    You save {formatPrice(couponDiscount)} on this order!
                  </p>
                )}
              </div>

              <Button size="lg" className="w-full mt-4 gap-2" asChild>
                <Link to="/checkout">
                  Proceed to Checkout
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Trust Badges */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2 rounded-lg border p-3">
              <Truck className="size-4 text-primary shrink-0" />
              <div>
                <p className="text-xs font-medium">Free Delivery</p>
                <p className="text-[10px] text-muted-foreground">Above ₹499</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg border p-3">
              <ShieldCheck className="size-4 text-primary shrink-0" />
              <div>
                <p className="text-xs font-medium">Secure Payment</p>
                <p className="text-[10px] text-muted-foreground">100% Protected</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
