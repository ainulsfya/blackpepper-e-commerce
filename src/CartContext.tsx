import { createContext, useContext, useEffect, useState } from "react";

export type CartProductInput = {
  id: string;
  name: string;
  price: number | string;
  image?: string;
  category?: string;
  size?: string;
};

export type CartItem = {
  id: string;
  name: string;
  price: number;
  image?: string;
  category: string;
  size: string;
  quantity: number;
};

type ViewMode = "store" | "admin";

type CartContextType = {
  
  cart: CartItem[];
  totalItems: number;
  totalPrice: number;
  isOpen: boolean;
  viewMode: ViewMode;
  openCart: () => void;
  closeCart: () => void;
  openAdmin: () => void;
  openStore: () => void;
  addToCart: (product: CartProductInput, openDrawer?: boolean) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  changeQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
};

const setIsCartOpen: any = (isOpen: boolean) => {
  const event = new CustomEvent("cartOpenChange", { detail: isOpen });
  window.dispatchEvent(event);
}
const CartContext = createContext<CartContextType | null>(null);
const STORAGE_KEY = "piperine_cart";

const parsePrice = (val: number | string) => {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  const cleaned = parseFloat(val.replace(/[^0-9.]/g, ""));
  return Number.isFinite(cleaned) ? cleaned : 0;
};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>(() =>
    window.location.pathname.startsWith("/admin") ? "admin" : "store"
  );

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    const handlePopState = () => {
      setViewMode(window.location.pathname.startsWith("/admin") ? "admin" : "store");
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);

  const openAdmin = () => {
    setIsOpen(false);
    setViewMode("admin");
    if (!window.location.pathname.startsWith("/admin")) {
      window.history.pushState({}, "", "/admin");
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };

  const openStore = () => {
    setViewMode("store");
    if (window.location.pathname.startsWith("/admin")) {
      window.history.pushState({}, "", "/");
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };

  const addToCart = (product: CartProductInput, openDrawer = true) => {
    const numericPrice = parsePrice(product.price);
    const itemId = product.id || product.name.toLowerCase().replace(/\s+/g, "-");

    setCart((prev) => {
      const existing = prev.find((item) => item.id === itemId);
      if (existing) {
        return prev.map((item) =>
          item.id === itemId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          id: itemId,
          name: product.name,
          price: numericPrice,
          image: product.image,
          category: product.category || "Piperine Botanicals",
          size: product.size || "Standard",
          quantity: 1,
        },
      ];
    });

    if (openDrawer) {
      setIsOpen(true);
    }
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  };

  const changeQuantity = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const clearCart = () => setCart([]);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        totalItems,
        totalPrice,
        isOpen,
        viewMode,
        openCart,
        closeCart,
        openAdmin,
        openStore,
        addToCart,
        removeFromCart,
        updateQuantity,
        changeQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}