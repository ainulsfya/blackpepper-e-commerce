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
  category?: string;
  size?: string;
  quantity: number;
};

type ViewMode = "store" | "admin";

type CartContextType = {
  cart: CartItem[];
  totalItems: number;
  totalPrice: number;
  isOpen: boolean;
  viewMode: ViewMode;
  setStep: (step: ViewMode) => void;
  openCart: () => void;
  closeCart: () => void;
  openAdmin: () => void;
  openStore: () => void;
  addToCart: (product: CartProductInput) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  changeQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextType | null>(null);
const STORAGE_KEY = "piperine_cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("store");

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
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

  
  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);
  const openAdmin = () => {
    setIsOpen(false);
    setViewMode("admin");
  };
  const openStore = () => setViewMode("store");

  const addToCart = (product: CartProductInput) => {
    const numericPrice = Number(product.price) || 0;

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: numericPrice,
          image: product.image,
          category: product.category || "Botanical Products",
          size: product.size,
          quantity: 1,
        },
      ];
    });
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

  const changeQuantity = (id: string, deltaOrQty: number) => {
    setCart((prev) => {
      const target = prev.find((item) => item.id === id);
      if (!target) return prev;

      const nextQty =
        deltaOrQty === 1 || deltaOrQty === -1
          ? target.quantity + deltaOrQty
          : deltaOrQty;

      if (nextQty <= 0) {
        return prev.filter((item) => item.id !== id);
      }

      return prev.map((item) =>
        item.id === id ? { ...item, quantity: nextQty } : item
      );
    });
  };

  const clearCart = () => setCart([]);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce(
    (sum, item) => sum + Number(item.price || 0) * item.quantity,
    0
  );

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
        setStep: setViewMode,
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