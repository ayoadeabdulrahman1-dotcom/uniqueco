import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

const useWishlistStore = create(
  persist(
    (set, get) => ({
      wishlistItems: [],

      // Add a product to the wishlist
      addToWishlist: (product) => {
        if (!product?.id) return;

        const alreadyExists = get().wishlistItems.some(
          (item) => item.id === product.id,
        );

        if (alreadyExists) return;

        set((state) => ({
          wishlistItems: [...state.wishlistItems, product],
        }));
      },

      // Remove a product from the wishlist
      removeFromWishlist: (productId) => {
        set((state) => ({
          wishlistItems: state.wishlistItems.filter(
            (item) => item.id !== productId,
          ),
        }));
      },

      // Check whether a product is saved
      isInWishlist: (productId) =>
        get().wishlistItems.some((item) => item.id === productId),

      // Replace the whole list (used when syncing with Appwrite)
      setWishlistItems: (items) => set({ wishlistItems: items }),
      // Clear the wishlist
      clearWishlist: () => set({ wishlistItems: [] }),
    }),
    {
      name: "uniqueco-wishlist",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export default useWishlistStore;
