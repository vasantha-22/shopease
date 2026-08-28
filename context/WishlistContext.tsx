"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type WishlistProduct = {
  _id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  description: string;
  stock: number;
};

type WishlistContextValue = {
  items: WishlistProduct[];
  wishlistCount: number;
  addToWishlist: (product: WishlistProduct) => void;
  removeFromWishlist: (productId: string) => void;
  toggleWishlist: (product: WishlistProduct) => void;
  isInWishlist: (productId: string) => boolean;
};

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);
const WISHLIST_STORAGE_KEY = "shopease-wishlist";

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistProduct[]>([]);
  const [hasLoadedWishlist, setHasLoadedWishlist] = useState(false);

  useEffect(() => {
    try {
      const savedWishlist = window.localStorage.getItem(WISHLIST_STORAGE_KEY);

      if (savedWishlist) {
        const parsedWishlist: unknown = JSON.parse(savedWishlist);

        if (Array.isArray(parsedWishlist)) {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setItems(parsedWishlist as WishlistProduct[]);
        }
      }
    } catch {
      window.localStorage.removeItem(WISHLIST_STORAGE_KEY);
    } finally {
      setHasLoadedWishlist(true);
    }
  }, []);

  useEffect(() => {
    if (hasLoadedWishlist) {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
    }
  }, [hasLoadedWishlist, items]);

  function addToWishlist(product: WishlistProduct) {
    setItems((currentItems) => {
      const exists = currentItems.find((item) => item._id === product._id);

      if (exists) {
        return currentItems;
      }

      return [...currentItems, product];
    });
  }

  function removeFromWishlist(productId: string) {
    setItems((currentItems) =>
      currentItems.filter((item) => item._id !== productId)
    );
  }

  function toggleWishlist(product: WishlistProduct) {
    setItems((currentItems) => {
      const exists = currentItems.find((item) => item._id === product._id);

      if (exists) {
        return currentItems.filter((item) => item._id !== product._id);
      }

      return [...currentItems, product];
    });
  }

  function isInWishlist(productId: string) {
    return items.some((item) => item._id === productId);
  }

  const wishlistCount = items.length;

  return (
    <WishlistContext.Provider
      value={{
        items,
        wishlistCount,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        isInWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error("useWishlist must be used inside a WishlistProvider");
  }

  return context;
}
