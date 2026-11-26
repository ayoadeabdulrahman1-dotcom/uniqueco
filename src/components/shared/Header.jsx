
import * as React from "react";
import { Link, useNavigate } from "react-router";
import LogoMark from "@/components/LogoMark";
import {
  Search,
  ShoppingBag,
  ShoppingCart,
  UserRound,
  Heart,
  House,
  Info,
  CircleHelp,
  Monitor,
  Shirt,
  Home,
  Sparkles,
  ShoppingBasket,
  Dumbbell,
  Gamepad2,
  BookOpen,
  ChevronDown,
} from "lucide-react";

import { useCart } from "@/features/context/CartContext";
import useWishlistStore from "@/stores/wishlistStore";

import { Button } from "@/components/ui/button";
import useAuth from "@/stores/authStore";

const categories = [
  { label: "Electronics", slug: "electronics", icon: Monitor },
  { label: "Fashion", slug: "fashion", icon: Shirt },
  { label: "Home & Living", slug: "home-living", icon: Home },
  { label: "Beauty & Personal Care", slug: "beauty", icon: Sparkles },
  { label: "Groceries & Food", slug: "groceries", icon: ShoppingBasket },
  { label: "Sports & Outdoors", slug: "sports", icon: Dumbbell },
  { label: "Toys & Games", slug: "toys-games", icon: Gamepad2 },
  { label: "Books & Stationery", slug: "books-stationery", icon: BookOpen },
];

const navItems = [
  { label: "Home", href: "/", icon: House },
  { label: "About", href: "/about", icon: Info },
  { label: "Contact", href: "/contact", icon: CircleHelp },
];

export function Navbar() {
  const [categoriesOpen, setCategoriesOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const {loading, logout} = useAuth();
  const user = useAuth((state) => state.user);

  const navigate = useNavigate();
  const { cartCount } = useCart();
  console.log("Navbar cart count:", cartCount);

  const wishlistCount = useWishlistStore(
    (state) => state.wishlistItems.length
  );

  function handleSearch(event) {
    event.preventDefault();

    const query = searchQuery.trim();

    if (query) {
      navigate(`/search?q=${encodeURIComponent(query)}`);
      setCategoriesOpen(false);
    }
  }

  const searchBar = (
    <form
      onSubmit={handleSearch}
      role="search"
      className="flex w-full min-w-0 items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 transition focus-within:border-[#155EEF] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#155EEF]/15 sm:px-4"
    >
      <Search className="size-5 shrink-0 text-gray-500" />

      <input
        type="search"
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        placeholder="Search products..."
        aria-label="Search products"
        className="h-11 w-full min-w-0 flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-500"
      />

      <button
        type="submit"
        aria-label="Search products"
        className="shrink-0 rounded-full bg-[#155EEF] p-2 text-white transition hover:bg-blue-700"
      >
        <Search className="size-4" />
      </button>
    </form>
  );

  function renderCategoryLinks() {
    return categories.map((category) => {
      const Icon = category.icon;

      return (
        <Link
          key={category.slug}
          to={`/category/${category.slug}`}
          onClick={() => setCategoriesOpen(false)}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-700 transition hover:bg-[#EAF1FF] hover:text-[#155EEF]"
        >
          <Icon className="size-4 shrink-0" />
          <span>{category.label}</span>
        </Link>
      );
    });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white">
      <div className="mx-auto max-w-7xl px-3 sm:px-6">
        {/* Main header */}
        <div className="flex h-16 items-center gap-3">
          {/* UNIQUECO logo */}
          <Link
            to="/"
            aria-label="UNIQUECO home"
            className="flex shrink-0 items-center gap-2 text-[#155EEF]"
          >
            <LogoMark className="h-9 w-auto" />

            {/* <span className="text-base font-extrabold tracking-tight sm:text-xl">
              UNIQUECO
            </span> */}
          </Link>
          {/* Mobile search */}
             <div className="min-w-0 flex-1 md:hidden">
               {searchBar}
             </div>

          {/* Desktop search */}
          <div className="mx-4 hidden min-w-0 flex-1 md:block">
            {searchBar}
          </div>

          {/* Desktop actions */}
          <div className="ml-auto hidden shrink-0 items-center gap-2 md:flex lg:gap-3">
            <Link
              to="/account"
              aria-label="My Account"
              title="My Account"
              className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-[#155EEF]"
            >
              <UserRound className="size-5" />
              <span className="hidden lg:inline">{user?.fullname || user?.name || 'Account'}</span>
            </Link>
            {user?
              <Button variant="outline" onClick={async()=>{
                await logout();
                navigate("/signin")
              }}>Logout</Button>
            :
            <>
            <Link to="/signin" className="inline-flex">
              <Button variant="outline">Log in</Button>
            </Link>

            <Link to="/signup" className="inline-flex">
              <Button className="bg-[#155EEF] hover:bg-blue-700">
                Sign up
              </Button>
            </Link>
            </>
            }
            

            {/* Wishlist */}
            <Link
              to="/wishlist"
              aria-label={`Wishlist, ${wishlistCount} items`}
              title="Wishlist"
              className="relative inline-flex items-center justify-center p-2 text-foreground transition hover:text-[#155EEF]"
            >
              <Heart
                className={`size-5 ${
                  wishlistCount > 0
                    ? "fill-rose-500 text-rose-500"
                    : ""
                }`}
              />

              {wishlistCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold leading-none text-white ring-2 ring-white">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              aria-label={`Shopping cart, ${cartCount} items`}
              title="Shopping Cart"
              className="relative inline-flex items-center justify-center p-2 text-foreground transition hover:text-[#155EEF]"
            >
              <ShoppingCart className="size-6" />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#155EEF] px-1 text-[11px] font-bold leading-none text-white ring-2 ring-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>  

        
      </div>

      {/* Desktop navigation remains unchanged */}
      <div className="hidden border-t border-gray-100 bg-white md:block">
        <nav className="mx-auto flex h-12 max-w-7xl items-center gap-7 px-6 text-sm">
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="font-medium text-slate-600 transition hover:text-[#155EEF]"
            >
              {item.label}
            </Link>
          ))}

          <div
            className="relative"
            onMouseEnter={() => setCategoriesOpen(true)}
            onMouseLeave={() => setCategoriesOpen(false)}
          >
            <button
              type="button"
              onClick={() =>
                setCategoriesOpen((previous) => !previous)
              }
              aria-expanded={categoriesOpen}
              className="flex h-12 items-center gap-1.5 font-medium text-slate-600 transition hover:text-[#155EEF]"
            >
              Categories

              <ChevronDown
                className={`size-4 transition-transform ${
                  categoriesOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {categoriesOpen && (
              <div className="absolute left-0 top-full z-50 w-64 rounded-xl border border-slate-100 bg-white p-2 shadow-xl">
                {renderCategoryLinks()}
              </div>
            )}
          </div>

          <span className="ml-auto text-sm text-slate-500">
            Shop smart. Shop UNIQUECO.
          </span>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
