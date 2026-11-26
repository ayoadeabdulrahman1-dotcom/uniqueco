
import { Heart } from "lucide-react";
import { toast } from "sonner";

import useWishlistStore from "@/stores/wishlistStore";
import useAuth from "@/stores/authStore";

export default function WishlistButton({
  product,
  className = "",
  showLabel = false,
}) {

    const {isAuthenticated, loading} = useAuth()
  const isInWishlist = useWishlistStore((state) =>
    state.wishlistItems.some((item) => item.id === product?.id)
  );

  const addToWishlist = useWishlistStore(
    (state) => state.addToWishlist
  );

  const removeFromWishlist = useWishlistStore(
    (state) => state.removeFromWishlist
  );

  const handleToggleWishlist = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!product?.id) {
      toast.error("This product cannot be saved right now.");
      return;
    }

    if (!isAuthenticated && !loading) {
        toast.error("Login or Signup is required!")
        return;
    }

    if (isInWishlist) {
      removeFromWishlist(product.id);
      toast.success("Removed from your wishlist");
    } else {
      addToWishlist(product);
      toast.success("Added to your wishlist");
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggleWishlist}
      aria-label={
        isInWishlist
          ? `Remove ${product?.name} from wishlist`
          : `Add ${product?.name} to wishlist`
      }
      aria-pressed={isInWishlist}
      title={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
      className={`inline-flex items-center justify-center gap-2 rounded-full transition-colors ${
        isInWishlist
          ? "bg-rose-50 text-rose-600"
          : "bg-white text-slate-600 hover:bg-rose-50 hover:text-rose-600"
      } ${className}`}
    >
      <Heart
        className={`h-5 w-5 ${isInWishlist ? "fill-current" : ""}`}
      />
      {showLabel && (
        <span>{isInWishlist ? "Saved" : "Add to Wishlist"}</span>
      )}
    </button>
  );
}
