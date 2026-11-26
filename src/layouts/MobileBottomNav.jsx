
import { NavLink, useLocation } from "react-router";
import {
  Home,
  LayoutGrid,
  ShoppingCart,
  Heart,
  UserRound,
} from "lucide-react";

import { useCart } from "@/features/context/CartContext";
import useWishlistStore from "@/stores/wishlistStore";

const navItems = [
  {
    label: "Home",
    to: "/",
    icon: Home,
    match: (path) => path === "/",
  },
  {
    label: "Categories",
    to: "/categories",
    icon: LayoutGrid,
    match: (path) =>
      path === "/categories" || path.startsWith("/category"),
  },
  {
    label: "Cart",
    to: "/cart",
    icon: ShoppingCart,
    match: (path) => path === "/cart",
  },
  {
    label: "Wishlist",
    to: "/wishlist",
    icon: Heart,
    match: (path) => path.startsWith("/wishlist"),
  },
  {
    label: "Account",
    to: "/account",
    icon: UserRound,
    match: (path) =>
      [
        "/account",
        "/signin",
        "/signup",
        "/forgot-password",
        "/verify-phone",
      ].includes(path),
  },
];

export default function MobileBottomNav() {
  const location = useLocation();
  const { cartCount } = useCart();

  const wishlistCount = useWishlistStore(
    (state) => state.wishlistItems.length
  );

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(15,23,42,0.06)] sm:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5">
        {navItems.map(({ label, to, icon: Icon, match }) => {
          const active = match(location.pathname);
          const badgeCount =
            label === "Cart"
              ? cartCount
              : label === "Wishlist"
                ? wishlistCount
                : 0;

          return (
            <NavLink
              key={label}
              to={to}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-w-0 flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors ${
                active ? "text-[#155EEF]" : "text-slate-600"
              }`}
            >
              <span className="relative">
                <Icon
                  className={`size-[22px] ${
                    active ? "stroke-[2.5]" : "stroke-[1.8]"
                  }`}
                />

                {badgeCount > 0 && (
                  <span
                    className={`absolute -right-2 -top-2 flex min-h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold text-white ${
                      label === "Wishlist"
                        ? "bg-rose-500"
                        : "bg-[#155EEF]"
                    }`}
                  >
                    {badgeCount > 99 ? "99+" : badgeCount}
                  </span>
                )}
              </span>

              <span>{label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
