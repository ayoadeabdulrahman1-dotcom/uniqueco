
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getProducts } from "@/lib/actions";

const CartContext = createContext(null);

const STORAGE_KEY = "uniqueco-cart";

function getInitialCart() {
  try {
    const savedCart = localStorage.getItem(STORAGE_KEY);
    return savedCart ? JSON.parse(savedCart) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(getInitialCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch (error) {
      console.error("Unable to save cart:", error);
    }
  }, [cartItems]);
  useEffect(() => {
  let isActive = true;

  async function refreshCartStock() {
    try {
      const products = await getProducts();

      if (!isActive) return;

      const productMap = new Map(
        products.map((product) => [product.id, product])
      );

      setCartItems((currentItems) =>
        currentItems.map((item) => {
          const latestProduct = productMap.get(item.id);

          return {
            ...item,
            stock: Number(latestProduct?.stock) || 0,
          };
        })
      );
    } catch (error) {
      console.error("Unable to refresh cart stock:", error);
    }
  }

  refreshCartStock();

  return () => {
    isActive = false;
  };
}, []);

  const addToCart = useCallback((product, quantity = 1) => {
    if (!product || !product.id) return;

    const requestedQuantity = Math.max(
      1,
      Math.floor(Number(quantity) || 1)
    );

    setCartItems((currentItems) => {
      const existingItem = currentItems.find(
        (item) => item.id === product.id
      );

      const stock = Number(product.stock) || 0;

      if (stock < 1) return currentItems;

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: Math.min(
                  item.quantity + requestedQuantity,
                  stock
                ),
              }
            : item
        );
      }

      return [
        ...currentItems,
        {
          ...product,
          quantity: Math.min(requestedQuantity, stock),
        },
      ];
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.id !== productId)
    );
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
  const nextQuantity = Math.floor(Number(quantity));

  setCartItems((currentItems) =>
    currentItems.map((item) => {
      if (item.id !== productId) return item;

      const stock = Number(item.stock) || 0;

      if (nextQuantity < 1 || stock < 1) {
        return item;
      }

      if (nextQuantity > stock) {
        return item;
      }

      return {
        ...item,
        quantity: nextQuantity,
      };
    })
  );
}, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const value = useMemo(
    () => ({
      cartItems,
      cartCount,
      subtotal,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    }),
    [
      cartItems,
      cartCount,
      subtotal,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
