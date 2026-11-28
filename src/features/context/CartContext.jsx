import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { getProducts, getRemoteCart, saveRemoteCart } from "@/lib/actions";
import useAuth from "@/stores/authStore";

const CartContext = createContext(null);

const STORAGE_KEY = "uniqueco-cart";
const OWNER_KEY = "uniqueco-cart-owner";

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
  const [synced, setSynced] = useState(false);
  const previousUserId = useRef(null);

  const userId = useAuth((state) =>
    state.isAuthenticated ? state.user?.$id : null,
  );

  // Local cache
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } catch (error) {
      console.error("Unable to save cart:", error);
    }
  }, [cartItems]);

  // Refresh stock
  useEffect(() => {
    let isActive = true;

    async function refreshCartStock() {
      try {
        const products = await getProducts();
        if (!isActive) return;

        const productMap = new Map(
          products.map((product) => [product.id, product]),
        );

        setCartItems((currentItems) =>
          currentItems.map((item) => {
            const latestProduct = productMap.get(item.id);
            return { ...item, stock: Number(latestProduct?.stock) || 0 };
          }),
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

  // On logout: clear the cart so the next person doesn't inherit it
  useEffect(() => {
    if (previousUserId.current && !userId) {
      setCartItems([]);
      setSynced(false);
      try {
        localStorage.removeItem(OWNER_KEY);
      } catch {}
    }
    previousUserId.current = userId;
  }, [userId]);

  // On login or page load: load the saved cart from Appwrite
  useEffect(() => {
    if (!userId) return;

    let isActive = true;
    setSynced(false);

    async function loadRemoteCart() {
      try {
        const [products, remoteItems] = await Promise.all([
          getProducts(),
          getRemoteCart(userId),
        ]);

        if (!isActive) return;

        const productMap = new Map(
          products.map((product) => [product.id, product]),
        );

        let owner = null;
        try {
          owner = localStorage.getItem(OWNER_KEY);
        } catch {}

        setCartItems((currentItems) => {
          const quantities = new Map();

          for (const item of remoteItems) {
            quantities.set(item.id, Number(item.quantity) || 0);
          }

          // Only a guest cart (no owner yet) is merged in.
          // For a returning user, the saved cart wins.
          if (owner === null) {
            for (const item of currentItems) {
              quantities.set(
                item.id,
                Math.max(
                  quantities.get(item.id) || 0,
                  Number(item.quantity) || 0,
                ),
              );
            }
          }

          const merged = [];

          for (const [id, quantity] of quantities) {
            const product = productMap.get(id);
            const stock = Number(product?.stock) || 0;

            if (!product || stock < 1 || quantity < 1) continue;

            merged.push({ ...product, quantity: Math.min(quantity, stock) });
          }

          return merged;
        });

        try {
          localStorage.setItem(OWNER_KEY, userId);
        } catch {}

        setSynced(true);
      } catch (error) {
        console.error("Unable to load saved cart:", error);
      }
    }

    loadRemoteCart();

    return () => {
      isActive = false;
    };
  }, [userId]);

  // Save changes to Appwrite (debounced)
  useEffect(() => {
    if (!userId || !synced) return;

    const timer = setTimeout(() => {
      saveRemoteCart(
        userId,
        cartItems.map(({ id, quantity }) => ({ id, quantity })),
      ).catch((error) => console.error("Unable to save cart:", error));
    }, 500);

    return () => clearTimeout(timer);
  }, [cartItems, userId, synced]);

  const addToCart = useCallback((product, quantity = 1) => {
    if (!product || !product.id) return;

    const requestedQuantity = Math.max(1, Math.floor(Number(quantity) || 1));

    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.id === product.id);
      const stock = Number(product.stock) || 0;

      if (stock < 1) return currentItems;

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: Math.min(item.quantity + requestedQuantity, stock),
              }
            : item,
        );
      }

      return [
        ...currentItems,
        { ...product, quantity: Math.min(requestedQuantity, stock) },
      ];
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.id !== productId),
    );
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    const nextQuantity = Math.floor(Number(quantity));

    setCartItems((currentItems) =>
      currentItems.map((item) => {
        if (item.id !== productId) return item;

        const stock = Number(item.stock) || 0;

        if (nextQuantity < 1 || stock < 1) return item;
        if (nextQuantity > stock) return item;

        return { ...item, quantity: nextQuantity };
      }),
    );
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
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
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}