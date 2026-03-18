import api from "./axios";

// --- Types ---
export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productPrice: number;
  quantity: number;
  totalPrice: number;
}

export interface SubOrder {
  id: string;
  status: "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  store: {
    id: string;
    name: string;
    slug: string;
  };
  items: OrderItem[];
  subTotal: number;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  totalAmount: number;
  status: "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  shippingAddress: Record<string, string>;
  billingAddress: Record<string, string>;
  cancelReason?: string;
  cancelledAt?: string;
  subOrders: SubOrder[];
  payment?: {
    id: string;
    status: string;
    razorpayOrderId: string;
    razorpayPaymentId?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface OrdersResponse {
  data: Order[];
  meta: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
}

// Seller sub-order type (includes order info)
export interface SellerSubOrder extends SubOrder {
  order: {
    id: string;
    orderNumber: string;
    shippingAddress: Record<string, string>;
    customer?: { email: string };
  };
}

export interface SellerOrdersResponse {
  data: SellerSubOrder[];
  meta: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
  };
}

// --- Customer API Functions ---

/** Checkout — place order from cart */
export const checkout = async (data: {
  shippingAddressId: string;
  billingAddressId?: string;
}) => {
  const res = await api.post<Order>("/orders/checkout", data);
  return res.data;
};

/** Get customer's orders (paginated) */
export const getOrders = async (query?: {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortType?: "asc" | "desc";
}) => {
  const res = await api.get<OrdersResponse>("/orders", { params: query });
  return res.data;
};

/** Get single order detail */
export const getOrderById = async (orderId: string) => {
  const res = await api.get<Order>(`/orders/${orderId}`);
  return res.data;
};

/** Cancel a PENDING order */
export const cancelOrder = async (orderId: string, reason: string) => {
  const res = await api.patch<Order>(`/orders/${orderId}/cancel`, { reason });
  return res.data;
};

// --- Seller API Functions ---

/** Get seller's sub-orders (paginated) */
export const getSellerOrders = async (query?: {
  page?: number;
  limit?: number;
  status?: string;
  sortBy?: string;
  sortType?: "asc" | "desc";
}) => {
  const res = await api.get<SellerOrdersResponse>("/orders/seller/my-orders", { params: query });
  return res.data;
};

/** Update sub-order status (seller) */
export const updateSubOrderStatus = async (
  subOrderId: string,
  status: "CONFIRMED" | "SHIPPED" | "DELIVERED"
) => {
  const res = await api.patch<SubOrder>(`/orders/seller/${subOrderId}/status`, { status });
  return res.data;
};
