import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { getCart } from "@/api/cart.api";
import { useAuth } from "./AuthContext";

interface CartContextType {
  cartCount: number;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType>({
  cartCount: 0,
  refreshCart: async () => {},
});

export const useCart = () => useContext(CartContext);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartCount, setCartCount] = useState(0);
  const { user } = useAuth();

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCartCount(0);
      return;
    }
    try {
      const cart = await getCart();
      setCartCount(cart.summary?.totalItems || cart.items?.length || 0);
    } catch {
      setCartCount(0);
    }
  }, [user]);

  // Fetch cart on login/logout
  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  return (
    <CartContext.Provider value={{ cartCount, refreshCart }}>
      {children}
    </CartContext.Provider>
  );
}
