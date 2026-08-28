"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/context/AuthContext";

export type CartProduct = {
  _id: string;
  name: string;
  price: number;
  image: string;
  stock?: number;
};

export type CartItem = CartProduct & {
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  addToCart: (product: CartProduct) => void;
  increaseQuantity: (productId: string) => void;
  decreaseQuantity: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);
const GUEST_CART_STORAGE_KEY = "shopease-cart";

function mergeCarts(serverItems: CartItem[], guestItems: CartItem[]): CartItem[] {
  const merged = new Map<string, CartItem>();
  for (const item of serverItems) {
    merged.set(item._id, item);
  }
  for (const item of guestItems) {
    const existing = merged.get(item._id);
    if (existing) {
      merged.set(item._id, { ...existing, quantity: existing.quantity + item.quantity });
    } else {
      merged.set(item._id, item);
    }
  }
  return Array.from(merged.values());
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hasLoadedCart, setHasLoadedCart] = useState(false);
  const { user, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) return;

    async function loadCart() {
      let guestCart: CartItem[] = [];
      if (!user) {
        try {
          const savedCart = window.localStorage.getItem(GUEST_CART_STORAGE_KEY);
          if (savedCart) {
            const parsedCart: unknown = JSON.parse(savedCart);
            if (Array.isArray(parsedCart)) {
              guestCart = parsedCart as CartItem[];
            }
          }
        } catch {
          window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
        }
      }

      if (user) {
        try {
          const response = await fetch("/api/cart", { cache: "no-store" });
          const data = await response.json();
          const serverItems = (response.ok && data.success ? data.items || [] : []) as CartItem[];
          const mergedItems = mergeCarts(serverItems, guestCart);
          setItems(mergedItems);
          if (mergedItems.length > 0) {
            try {
              await fetch("/api/cart", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ items: mergedItems }),
              });
            } catch {
              // silent fail for cart merge sync
            }
          }
          window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
        } catch {
          if (guestCart.length > 0) {
            setItems(guestCart);
          } else {
            setItems([]);
          }
        }
      } else {
        setItems(guestCart);
      }
      setHasLoadedCart(true);
    }

    loadCart();
  }, [user, authLoading]);

  useEffect(() => {
    if (!hasLoadedCart) return;

    if (user) {
      let cancelled = false;
      async function saveCart() {
        try {
          await fetch("/api/cart", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items }),
          });
        } catch {
          // silent fail for cart sync
        }
        if (cancelled) return;
      }

      saveCart();
      return () => {
        cancelled = true;
      };
    } else {
      window.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(items));
    }
  }, [hasLoadedCart, items, user]);

  function addToCart(product: CartProduct) {
    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item._id === product._id);

      if (existingItem) {
        return currentItems.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentItems, { ...product, quantity: 1 }];
    });
  }

  function increaseQuantity(productId: string) {
    setItems((currentItems) =>
      currentItems.map((item) =>
        item._id === productId && item.quantity < (item.stock ?? Infinity)
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  }

  function decreaseQuantity(productId: string) {
    setItems((currentItems) =>
      currentItems
        .map((item) =>
          item._id === productId && item.quantity > 1
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(productId: string) {
    setItems((currentItems) =>
      currentItems.filter((item) => item._id !== productId)
    );
  }

  function clearCart() {
    setItems([]);
  }

  const totalItems = items.reduce((total, item) => total + item.quantity, 0);
  const totalPrice = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        totalPrice,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside a CartProvider");
  }

  return context;
}

