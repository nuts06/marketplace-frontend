import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MapPin,
  Package,
  CreditCard,
  ChevronRight,
  Check,
  Plus,
  Pencil,
  Trash2,
  ArrowLeft,
  Store,
  ShieldCheck,
  Truck,
  Clock,
  X,
  AlertCircle,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { loadRazorpayScript } from "@/utils/razorpay";
import type { RazorpaySuccessResponse } from "@/utils/razorpay";
import { createPaymentOrder, verifyPayment } from "@/api/payment.api";
import { useAuth } from "@/context/AuthContext";
import {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress as deleteAddressAPI,
} from "@/api/address.api";
import type { Address } from "@/api/address.api";
import { getCart } from "@/api/cart.api";
import type { CartItem } from "@/api/cart.api";
import { checkout } from "@/api/order.api";

const indianStates = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
  "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram",
  "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Delhi", "Jammu & Kashmir", "Ladakh",
];

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

const steps = [
  { id: 1, label: "Address", icon: MapPin },
  { id: 2, label: "Review", icon: Package },
  { id: 3, label: "Payment", icon: CreditCard },
];

const emptyAddressForm = {
  label: "Home",
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
};

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);

  // Address state
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressForm, setAddressForm] = useState(emptyAddressForm);
  const [savingAddress, setSavingAddress] = useState(false);

  // Cart state
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  // Payment state
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Loading
  const [loading, setLoading] = useState(true);

  // Fetch addresses + cart on mount
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [addressData, cartData] = await Promise.all([
        getAddresses(),
        getCart(),
      ]);
      setAddresses(addressData);
      setCartItems(cartData.items);
      const defaultAddr = addressData.find((a) => a.isDefault);
      if (defaultAddr) setSelectedAddressId(defaultAddr.id);
      else if (addressData.length > 0) setSelectedAddressId(addressData[0].id);
    } catch {
      // Error handling
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Calculations
  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const deliveryFee = 0;
  const totalAmount = subtotal + deliveryFee;
  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);

  // Group cart items by store
  const itemsByStore = cartItems.reduce<Record<string, CartItem[]>>((acc, item) => {
    const storeName = item.product.store?.name || "Store";
    if (!acc[storeName]) acc[storeName] = [];
    acc[storeName].push(item);
    return acc;
  }, {});

  // --- Address Handlers ---
  const handleAddressFormChange = (field: string, value: string) => {
    setAddressForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveAddress = async () => {
    if (!addressForm.fullName || !addressForm.phone || !addressForm.addressLine1 || !addressForm.city || !addressForm.state || !addressForm.postalCode) return;

    setSavingAddress(true);
    try {
      if (editingAddressId) {
        await updateAddress(editingAddressId, {
          fullName: addressForm.fullName,
          phone: addressForm.phone,
          addressLine1: addressForm.addressLine1,
          addressLine2: addressForm.addressLine2 || undefined,
          city: addressForm.city,
          state: addressForm.state,
          postalCode: addressForm.postalCode,
          label: addressForm.label,
        });
      } else {
        const newAddr = await createAddress({
          fullName: addressForm.fullName,
          phone: addressForm.phone,
          addressLine1: addressForm.addressLine1,
          addressLine2: addressForm.addressLine2 || undefined,
          city: addressForm.city,
          state: addressForm.state,
          postalCode: addressForm.postalCode,
          country: addressForm.country,
          label: addressForm.label,
        });
        setSelectedAddressId(newAddr.id);
      }

      // Refresh addresses
      const updated = await getAddresses();
      setAddresses(updated);
      setShowAddressForm(false);
      setEditingAddressId(null);
      setAddressForm(emptyAddressForm);
    } catch {
      // Error handling
    } finally {
      setSavingAddress(false);
    }
  };

  const handleEditAddress = (address: Address) => {
    setEditingAddressId(address.id);
    setAddressForm({
      label: address.label || "Home",
      fullName: address.fullName,
      phone: address.phone,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2 || "",
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country || "India",
    });
    setShowAddressForm(true);
  };

  const handleDeleteAddress = async (addressId: string) => {
    try {
      await deleteAddressAPI(addressId);
      const updated = await getAddresses();
      setAddresses(updated);
      if (selectedAddressId === addressId) {
        setSelectedAddressId(updated[0]?.id || "");
      }
    } catch {
      // Error handling
    }
  };

  // --- Place Order + Razorpay ---
  const handlePlaceOrder = async () => {
    setIsPlacingOrder(true);
    setPaymentError("");

    try {
      // Step 1: Load Razorpay script
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        setPaymentError("Failed to load Razorpay. Please check your internet connection.");
        setIsPlacingOrder(false);
        return;
      }

      // Step 2: Create order via checkout API
      const order = await checkout({ shippingAddressId: selectedAddressId });

      // Step 3: Create Razorpay payment order
      const paymentData = await createPaymentOrder(order.id);

      // Step 4: Open Razorpay checkout popup
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: paymentData.amount,
        currency: paymentData.currency || "INR",
        name: "Marketplace",
        description: `Order ${order.orderNumber}`,
        order_id: paymentData.razorpayOrderId,
        handler: async (response: RazorpaySuccessResponse) => {
          try {
            // Step 5: Verify payment
            await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: order.id,
            });

            setPaymentSuccess(true);
            setIsPlacingOrder(false);

            setTimeout(() => {
              navigate(`/orders/${order.id}`);
            }, 2000);
          } catch {
            setPaymentError("Payment verification failed. Contact support if money was deducted.");
            setIsPlacingOrder(false);
          }
        },
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },
        theme: {
          color: "#16a34a",
        },
        modal: {
          ondismiss: () => {
            setIsPlacingOrder(false);
            setPaymentError("Payment cancelled. Your order is saved — you can pay later from My Orders.");
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        (err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setPaymentError(message);
      setIsPlacingOrder(false);
    }
  };

  // --- Loading ---
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32">
        <Loader2 className="size-8 animate-spin text-primary mb-3" />
        <p className="text-sm text-muted-foreground">Loading checkout...</p>
      </div>
    );
  }

  // --- Empty Cart ---
  if (cartItems.length === 0 && !paymentSuccess) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <p className="text-lg font-semibold mb-2">Your cart is empty</p>
        <p className="text-sm text-muted-foreground mb-4">Add items before checking out.</p>
        <Button asChild>
          <Link to="/products">Browse Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6">
      {/* Back to Cart */}
      <Button variant="ghost" size="sm" className="mb-4" asChild>
        <Link to="/cart">
          <ArrowLeft className="size-3.5 mr-1.5" />
          Back to Cart
        </Link>
      </Button>

      {/* Stepper */}
      <div className="flex items-center justify-center gap-0 mb-8">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <button
              onClick={() => {
                if (step.id < currentStep) setCurrentStep(step.id);
              }}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                currentStep === step.id
                  ? "bg-primary text-primary-foreground"
                  : currentStep > step.id
                  ? "bg-primary/10 text-primary cursor-pointer"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              <div className="flex size-5 items-center justify-center">
                {currentStep > step.id ? (
                  <Check className="size-3.5" />
                ) : (
                  <step.icon className="size-3.5" />
                )}
              </div>
              <span className="hidden sm:inline">{step.label}</span>
            </button>
            {index < steps.length - 1 && (
              <ChevronRight className="mx-2 size-4 text-muted-foreground" />
            )}
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_350px]">
        {/* Main Content */}
        <div>
          {/* ========== STEP 1: ADDRESS ========== */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Select Delivery Address</h2>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5"
                  onClick={() => {
                    setEditingAddressId(null);
                    setAddressForm(emptyAddressForm);
                    setShowAddressForm(true);
                  }}
                >
                  <Plus className="size-3.5" />
                  Add New
                </Button>
              </div>

              {/* Address Form */}
              {showAddressForm && (
                <Card className="border-primary">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold">
                        {editingAddressId ? "Edit Address" : "Add New Address"}
                      </h3>
                      <Button variant="ghost" size="icon-xs" onClick={() => { setShowAddressForm(false); setEditingAddressId(null); setAddressForm(emptyAddressForm); }}>
                        <X className="size-3.5" />
                      </Button>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <Label className="text-xs mb-1">Address Label</Label>
                        <Select value={addressForm.label} onValueChange={(v) => handleAddressFormChange("label", v)}>
                          <SelectTrigger className="h-9 text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Home">Home</SelectItem>
                            <SelectItem value="Office">Office</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs mb-1">Full Name *</Label>
                        <Input value={addressForm.fullName} onChange={(e) => handleAddressFormChange("fullName", e.target.value)} placeholder="John Doe" className="h-9 text-xs" />
                      </div>
                      <div>
                        <Label className="text-xs mb-1">Phone *</Label>
                        <Input value={addressForm.phone} onChange={(e) => handleAddressFormChange("phone", e.target.value)} placeholder="+91 98765 43210" className="h-9 text-xs" />
                      </div>
                      <div className="sm:col-span-2">
                        <Label className="text-xs mb-1">Address Line 1 *</Label>
                        <Input value={addressForm.addressLine1} onChange={(e) => handleAddressFormChange("addressLine1", e.target.value)} placeholder="Flat/House No., Building Name" className="h-9 text-xs" />
                      </div>
                      <div className="sm:col-span-2">
                        <Label className="text-xs mb-1">Address Line 2</Label>
                        <Input value={addressForm.addressLine2} onChange={(e) => handleAddressFormChange("addressLine2", e.target.value)} placeholder="Street, Landmark (Optional)" className="h-9 text-xs" />
                      </div>
                      <div>
                        <Label className="text-xs mb-1">City *</Label>
                        <Input value={addressForm.city} onChange={(e) => handleAddressFormChange("city", e.target.value)} placeholder="Jaipur" className="h-9 text-xs" />
                      </div>
                      <div>
                        <Label className="text-xs mb-1">State *</Label>
                        <Select value={addressForm.state} onValueChange={(v) => handleAddressFormChange("state", v)}>
                          <SelectTrigger className="h-9 text-xs"><SelectValue placeholder="Select state" /></SelectTrigger>
                          <SelectContent>
                            {indianStates.map((state) => (<SelectItem key={state} value={state}>{state}</SelectItem>))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs mb-1">Postal Code *</Label>
                        <Input value={addressForm.postalCode} onChange={(e) => handleAddressFormChange("postalCode", e.target.value)} placeholder="302001" className="h-9 text-xs" maxLength={6} />
                      </div>
                      <div>
                        <Label className="text-xs mb-1">Country</Label>
                        <Input value={addressForm.country} disabled className="h-9 text-xs bg-muted" />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 mt-4">
                      <Button variant="outline" size="sm" onClick={() => { setShowAddressForm(false); setEditingAddressId(null); setAddressForm(emptyAddressForm); }}>Cancel</Button>
                      <Button size="sm" onClick={handleSaveAddress} disabled={savingAddress}>
                        {savingAddress ? <><Loader2 className="size-3 animate-spin mr-1" />Saving...</> : editingAddressId ? "Update Address" : "Save Address"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Address List */}
              {addresses.map((address) => (
                <Card
                  key={address.id}
                  className={`cursor-pointer transition-all ${selectedAddressId === address.id ? "border-primary ring-2 ring-primary/20" : "hover:border-muted-foreground/30"}`}
                  onClick={() => setSelectedAddressId(address.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border-2 ${selectedAddressId === address.id ? "border-primary" : "border-muted-foreground/30"}`}>
                          {selectedAddressId === address.id && <div className="size-2 rounded-full bg-primary" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-semibold">{address.fullName}</span>
                            {address.label && <Badge variant="secondary" className="text-[10px]">{address.label}</Badge>}
                            {address.isDefault && <Badge className="text-[10px]">Default</Badge>}
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {address.addressLine1}{address.addressLine2 && `, ${address.addressLine2}`}
                          </p>
                          <p className="text-sm text-muted-foreground">{address.city}, {address.state} - {address.postalCode}</p>
                          <p className="text-xs text-muted-foreground mt-1">Phone: {address.phone}</p>
                        </div>
                      </div>
                      <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon-xs" onClick={() => handleEditAddress(address)}><Pencil className="size-3" /></Button>
                        {!address.isDefault && (
                          <Button variant="ghost" size="icon-xs" className="text-destructive hover:text-destructive" onClick={() => handleDeleteAddress(address.id)}><Trash2 className="size-3" /></Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {addresses.length === 0 && !showAddressForm && (
                <div className="text-center py-12">
                  <MapPin className="size-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No addresses saved. Add one to continue.</p>
                </div>
              )}

              <div className="flex justify-end">
                <Button size="lg" disabled={!selectedAddressId} onClick={() => setCurrentStep(2)} className="gap-2">
                  Continue to Review
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          )}

          {/* ========== STEP 2: ORDER REVIEW ========== */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">Review Your Order</h2>

              {selectedAddress && (
                <Card className="bg-muted/30">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-2">
                        <MapPin className="size-4 text-primary mt-0.5 shrink-0" />
                        <div>
                          <p className="text-sm font-semibold">Delivering to</p>
                          <p className="text-sm text-muted-foreground mt-0.5">
                            {selectedAddress.fullName}, {selectedAddress.addressLine1}
                            {selectedAddress.addressLine2 && `, ${selectedAddress.addressLine2}`},
                            {" "}{selectedAddress.city}, {selectedAddress.state} - {selectedAddress.postalCode}
                          </p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="text-xs shrink-0" onClick={() => setCurrentStep(1)}>Change</Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Items grouped by store */}
              {Object.entries(itemsByStore).map(([storeName, items]) => (
                <Card key={storeName}>
                  <CardContent className="p-0">
                    <div className="flex items-center gap-2 border-b px-4 py-3 bg-muted/30">
                      <Store className="size-4 text-primary" />
                      <span className="text-sm font-semibold">{storeName}</span>
                      <div className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Truck className="size-3" />
                        <span>Estimated delivery: 3-5 days</span>
                      </div>
                    </div>
                    <div className="divide-y">
                      {items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3 p-4">
                          <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-muted flex items-center justify-center">
                            <span className="text-lg font-bold text-muted-foreground/30">{item.product.name.charAt(0)}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{item.product.name}</p>
                            <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                          </div>
                          <span className="text-sm font-bold shrink-0">{formatPrice(item.product.price * item.quantity)}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep(1)} className="gap-1.5">
                  <ArrowLeft className="size-3.5" />Back
                </Button>
                <Button size="lg" onClick={() => setCurrentStep(3)} className="gap-2">
                  Continue to Payment<ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          )}

          {/* ========== STEP 3: PAYMENT ========== */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">Payment</h2>

              {selectedAddress && (
                <Card className="bg-muted/30">
                  <CardContent className="flex items-center gap-2 p-3">
                    <MapPin className="size-4 text-primary shrink-0" />
                    <p className="text-xs text-muted-foreground truncate">
                      Delivering to: {selectedAddress.fullName}, {selectedAddress.city} - {selectedAddress.postalCode}
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Payment Methods */}
              <Card>
                <CardContent className="p-4">
                  <h3 className="text-sm font-semibold mb-4">Select Payment Method</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 rounded-lg border border-primary ring-2 ring-primary/20 p-3 cursor-pointer">
                      <div className="flex size-4 items-center justify-center rounded-full border-2 border-primary">
                        <div className="size-2 rounded-full bg-primary" />
                      </div>
                      <div className="flex items-center gap-2">
                        <CreditCard className="size-4 text-primary" />
                        <div>
                          <p className="text-sm font-medium">Pay with Razorpay</p>
                          <p className="text-[10px] text-muted-foreground">UPI, Cards, Net Banking, Wallets</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer opacity-50">
                      <div className="flex size-4 items-center justify-center rounded-full border-2 border-muted-foreground/30" />
                      <div className="flex items-center gap-2">
                        <Clock className="size-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">Cash on Delivery</p>
                          <p className="text-[10px] text-muted-foreground">Coming soon</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Success */}
              {paymentSuccess && (
                <Card className="border-green-500 bg-green-50 dark:bg-green-900/20">
                  <CardContent className="p-4 flex items-center gap-3">
                    <CheckCircle className="size-5 text-green-600 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-green-700 dark:text-green-400">Payment Successful!</p>
                      <p className="text-xs text-green-600 dark:text-green-500">Redirecting to your order...</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Payment Error */}
              {paymentError && (
                <Card className="border-red-300 bg-red-50 dark:bg-red-900/20">
                  <CardContent className="p-4 flex items-center gap-3">
                    <AlertCircle className="size-5 text-red-600 shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-red-700 dark:text-red-400">Payment Failed</p>
                      <p className="text-xs text-red-600 dark:text-red-500">{paymentError}</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Security Info */}
              <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-3">
                <ShieldCheck className="size-4 text-primary shrink-0" />
                <p className="text-xs text-muted-foreground">
                  Your payment is secured with 256-bit SSL encryption. We do not store your card details.
                </p>
              </div>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep(2)} className="gap-1.5" disabled={isPlacingOrder || paymentSuccess}>
                  <ArrowLeft className="size-3.5" />Back
                </Button>
                <Button size="lg" onClick={handlePlaceOrder} disabled={isPlacingOrder || paymentSuccess} className="gap-2">
                  {isPlacingOrder ? (
                    <><div className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />Processing...</>
                  ) : paymentSuccess ? (
                    <><CheckCircle className="size-4" />Payment Done</>
                  ) : (
                    <>Pay {formatPrice(totalAmount)}<ChevronRight className="size-4" /></>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* ========== ORDER SUMMARY SIDEBAR ========== */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold mb-4">Order Summary</h3>
              <div className="space-y-2 mb-4 pb-4 border-b">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="size-8 shrink-0 overflow-hidden rounded bg-muted flex items-center justify-center">
                        <span className="text-xs font-bold text-muted-foreground/40">{item.product.name.charAt(0)}</span>
                      </div>
                      <span className="text-xs truncate">{item.product.name}</span>
                      <span className="text-[10px] text-muted-foreground shrink-0">x{item.quantity}</span>
                    </div>
                    <span className="text-xs font-semibold shrink-0 ml-2">{formatPrice(item.product.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-2.5">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery</span>
                  <span>{deliveryFee === 0 ? <span className="text-green-600">FREE</span> : formatPrice(deliveryFee)}</span>
                </div>
                <div className="border-t pt-2.5 flex justify-between">
                  <span className="font-bold">Total</span>
                  <span className="font-bold text-lg">{formatPrice(totalAmount)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <div className="flex items-center gap-2 rounded-lg border p-2.5">
              <Truck className="size-4 text-primary shrink-0" />
              <p className="text-xs">Free delivery on orders above ₹499</p>
            </div>
            <div className="flex items-center gap-2 rounded-lg border p-2.5">
              <ShieldCheck className="size-4 text-primary shrink-0" />
              <p className="text-xs">100% secure payment</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
