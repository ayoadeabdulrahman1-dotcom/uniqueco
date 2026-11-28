import { useEffect, useRef, useState } from "react";
import {
  getProducts,
  getRemoteWishlist,
  saveRemoteWishlist,
} from "@/lib/actions";
import useAuth from "@/stores/authStore";
import useWishlistStore from "@/stores/wishlistStore";

const OWNER_KEY = "uniqueco-wishlist-owner";

export default function WishlistSync() {
  const userId = useAuth((state) =>
    state.isAuthenticated ? state.user?.$id : null,
  );
  const wishlistItems = useWishlistStore((state) => state.wishlistItems);
  const setWishlistItems = useWishlistStore((state) => state.setWishlistItems);

  const [synced, setSynced] = useState(false);
  const previousUserId = useRef(null);

  // On logout: clear the wishlist so the next person doesn't inherit it
  useEffect(() => {
    if (previousUserId.current && !userId) {
      setWishlistItems([]);
      setSynced(false);
      try {
        localStorage.removeItem(OWNER_KEY);
      } catch {}
    }
    previousUserId.current = userId;
  }, [userId, setWishlistItems]);

  // On login or page load: load the saved wishlist from Appwrite
  useEffect(() => {
    if (!userId) return;

    let isActive = true;
    setSynced(false);

    async function loadRemoteWishlist() {
      try {
        const [products, remoteIds] = await Promise.all([
          getProducts(),
          getRemoteWishlist(userId),
        ]);

        if (!isActive) return;

        const productMap = new Map(
          products.map((product) => [product.id, product]),
        );

        let owner = null;
        try {
          owner = localStorage.getItem(OWNER_KEY);
        } catch {}

        const ids = new Set(remoteIds);

        // Only a guest wishlist (no owner yet) is merged in.
        // For a returning user, the saved wishlist wins.
        if (owner === null) {
          for (const item of useWishlistStore.getState().wishlistItems) {
            ids.add(item.id);
          }
        }

        const merged = [...ids]
          .map((id) => productMap.get(id))
          .filter(Boolean);

        setWishlistItems(merged);

        try {
          localStorage.setItem(OWNER_KEY, userId);
        } catch {}

        setSynced(true);
      } catch (error) {
        console.error("Unable to load saved wishlist:", error);
      }
    }

    loadRemoteWishlist();

    return () => {
      isActive = false;
    };
  }, [userId, setWishlistItems]);

  // Save changes to Appwrite (debounced)
  useEffect(() => {
    if (!userId || !synced) return;

    const timer = setTimeout(() => {
      saveRemoteWishlist(
        userId,
        wishlistItems.map((item) => item.id),
      ).catch((error) => console.error("Unable to save wishlist:", error));
    }, 500);

    return () => clearTimeout(timer);
  }, [wishlistItems, userId, synced]);

  return null;
}