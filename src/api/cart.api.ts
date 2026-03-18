import api from "./axios";

// --- Types ---
export interface CartProduct {
  id: string;
  name: string;
  price: number;
  stock: number;
  isActive: boolean;
  store?: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface CartItem {
  id: string;
  userId: string;
  productId: string;
  quantity: number;
  itemTotal: number;
  createdAt: string;
  updatedAt: string;
  product: CartProduct;
}

export interface CartSummary {
  totalItems: number;
  totalPrice: number;
  itemCount: number;
}

export interface CartResponse {
  items: CartItem[];
  summary: CartSummary;
}

// --- API Functions ---

/** Get the full cart with items and summary */
export const getCart = async () => {
  const res = await api.get<CartResponse>("/cart");
  return res.data;
};

/** Add a product to cart (or increment quantity if already exists) */
export const addToCart = async (productId: string, quantity: number = 1) => {
  const res = await api.post<CartItem>("/cart", { productId, quantity });
  return res.data;
};

/** Update cart item quantity (set to 0 to remove) */
export const updateCartItem = async (cartItemId: string, quantity: number) => {
  const res = await api.patch(`/cart/${cartItemId}`, { quantity });
  return res.data;
};

/** Remove a single item from cart */
export const removeCartItem = async (cartItemId: string) => {
  await api.delete(`/cart/${cartItemId}`);
};

/** Clear entire cart */
export const clearCart = async () => {
  const res = await api.delete("/cart");
  return res.data;
};
