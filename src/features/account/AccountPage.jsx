
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { getCustomerOrders } from "@/lib/actions";
import {
  UserRound,
  Package,
  Heart,
  ShoppingCart,
  MapPin,
  Mail,
  Phone,
  Pencil,
  Save,
  X,
  ArrowLeft,
  ChevronRight,
  MessageCircle,
  CircleHelp,
  Info,
  Truck,
  PackageCheck,
  ShieldCheck,
  FileText,
  Headphones,
  CreditCard,
  Settings,
  ShoppingBag,
  LogIn,
  LogOut,
} from "lucide-react";

import { toast } from "sonner";
import { useCart } from "@/features/context/CartContext";
import useWishlistStore from "@/stores/wishlistStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GetProfile, UpdateProfile, IsAdmin } from "@/lib/auth";
import useAuth from "@/stores/authStore";

const PROFILE_KEY = "uniqueco-profile";
const ORDERS_KEY = "uniqueco-orders";

const WHATSAPP_NUMBER = "2348028227712";
const SUPPORT_EMAIL = "uniqueco0001@gmail.com";

const informationItems = [
  {
    label: "About UNIQUECO",
    description: "Learn more about our store",
    icon: Info,
    to: "/about",
  },
  {
    label: "FAQs",
    description: "Find answers to common questions",
    icon: CircleHelp,
    to: "/faqs",
  },
  {
    label: "Shipping Information",
    description: "Delivery details and policies",
    icon: Truck,
    to: "/shipping",
  },
  {
    label: "Returns & Refunds",
    description: "Our return policy",
    icon: PackageCheck,
    to: "/returns",
  },
  {
    label: "Privacy Policy",
    description: "How we handle your information",
    icon: ShieldCheck,
    to: "/privacy-policy",
  },
  {
    label: "Terms & Conditions",
    description: "Store terms and conditions",
    icon: FileText,
    to: "/terms",
  },
];

function readLocalStorage(key, fallback) {
  if (typeof window === "undefined") return fallback;

  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function getOrderId(order) {
  return (
    order?.$id ||
    order?.id ||
    order?.orderId ||
    order?.reference ||
    order?.orderNumber ||
    ""
  );
}

function getOrderTotal(order) {
  const value =
    order?.total ??
    order?.totalAmount ??
    order?.grandTotal ??
    order?.amount ??
    order?.subtotal ??
    0;

  const amount = Number(value);
  return Number.isFinite(amount) ? amount : 0;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getOrderStatus(order) {
  return (
    order?.orderStatus ||
    order?.status ||
    "pending"
  );
}

function SectionCard({ title, children, action }) {
  return (
    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-3 py-3 sm:flex-nowrap sm:gap-3 sm:px-4">
        <h2 className="text-sm font-bold text-[#0B1F3A]">{title}</h2>
        {action}
      </div>

      <div className="p-2 sm:p-3">{children}</div>
    </section>
  );
}

function MenuRow({
  icon: Icon,
  label,
  description,
  to,
  onClick,
  trailing,
  iconColor = "text-[#155EEF]",
}) {
  const content = (
    <div className="flex min-w-0 items-center gap-2 px-2 py-3 transition hover:bg-gray-50 sm:gap-3 sm:px-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50">
        <Icon className={`size-5 ${iconColor}`} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-[#0B1F3A]">{label}</p>

        {description && (
          <p className="mt-0.5 text-xs text-gray-500">{description}</p>
        )}
      </div>

      {trailing || (
        <ChevronRight className="size-4 shrink-0 text-gray-400" />
      )}
    </div>
  );

  if (to) {
    return (
      <Link
        to={to}
        className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]"
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="block w-full rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]"
    >
      {content}
    </button>
  );
}

export default function AccountPage() {
  const [section, setSection] = useState("menu");
  const [isEditing, setIsEditing] = useState(false);

  const {isAuthenticated, fetchCurrentUser, user, loading, logout, error} = useAuth();
  const [isLogout, setIsLogout] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const googleMode = searchParams.get("mode") === "google";

  const [profile, setProfile] = useState(() =>
    readLocalStorage(PROFILE_KEY, {
      fullName: "",
      email: "",
      phone: "",
      address: "",
    })
  );

  const [formData, setFormData] = useState(profile);

  const [orders, setOrders] = useState([]);
const [ordersLoading, setOrdersLoading] = useState(false);
const [ordersError, setOrdersError] = useState("");

  // Use your existing cart context.
  const { cartItems = [] } = useCart();

  // Use your existing Zustand wishlist store.
  const wishlistItems = useWishlistStore(
    (state) => state.wishlistItems
  );

  const cartCount = cartItems.reduce(
    (total, item) => total + (Number(item.quantity) || 1),
    0
  );

  const wishlistCount = wishlistItems.length;
  const orderCount = Array.isArray(orders) ? orders.length : 0;

  useEffect(() => {
    setFormData(profile);
  }, [profile]);

  useEffect(() => {
  if (loading || !isAuthenticated || !user?.$id) {
    return;
  }

  let isMounted = true;

  async function fetchOrders() {
    try {
      setOrdersLoading(true);
      setOrdersError("");

      const customerOrders = await getCustomerOrders(user.$id);

      if (isMounted) {
        setOrders(customerOrders);
      }
    } catch (error) {
      console.error("Unable to fetch customer orders:", error);

      if (isMounted) {
        setOrdersError("Unable to load your orders. Please try again.");
      }
    } finally {
      if (isMounted) {
        setOrdersLoading(false);
      }
    }
  }

  fetchOrders();

  return () => {
    isMounted = false;
  };
}, [user?.$id, isAuthenticated, loading]);


  // Handle Google login callback
  useEffect(() => {
    if (!googleMode) return;

    let active = true;

    async function completeGoogleLogin() {
      try {
        await fetchCurrentUser();

        const currentUser = await GetProfile();

        if (!currentUser?.$id) {
          throw new Error("Unable to retrieve Google user profile.");
        }

        // Create or update the UNIQUECO customer profile.
        await UpdateProfile(currentUser.$id, {
          fullname:
            currentUser.name ||
            currentUser.fullname ||
            currentUser.email?.split("@")[0] ||
            "UNIQUECO Customer",
          email: currentUser.email || "",
          mobile: currentUser.mobile || currentUser.phone || "",
          address: currentUser.address || "",
        });

        await fetchCurrentUser();

        // Check whether the Google account is an admin.
        const isAdmin = await IsAdmin();

        if (!active) return;

        navigate(isAdmin ? "/admin" : "/account", {
          replace: true,
        });
      } catch (error) {
        console.error("Google login failed:", error);

        if (active) {
          toast.error("Google sign-in failed. Please try again.");
          navigate("/signin", { replace: true });
        }
      }
    }

    completeGoogleLogin();

    return () => {
      active = false;
    };
  }, [googleMode, fetchCurrentUser, navigate]);


  // Handle normal account authentication and profile loading
  useEffect(() => {
    if (googleMode || loading) return;

    if (!isAuthenticated) {
      if (!isLogout) {
        toast.error("Please log in to continue.");
        navigate("/signin", { replace: true });
      }

      return;
    }

    if (user) {
      setProfile({
        fullName: user.name || user.fullname || "",
        email: user.email || "",
        phone: user.mobile || user.phone || "",
        address: user.address || "",
      });
    }
  }, [
    isAuthenticated,
    loading,
    isLogout,
    googleMode,
    user,
    navigate,
  ]);


  function updateField(field, value) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function saveProfile(event) {
    event.preventDefault();

    try {
    //   localStorage.setItem(PROFILE_KEY, JSON.stringify(formData));
      setProfile(formData);
      const {fullName, phone, ...rest} = formData;
      const {user: User, error, message } = await UpdateProfile(user.$id, {fullname: fullName, mobile: phone, ...rest})
      if (error) {
        console.log(error);
        throw new Error("");
        
      }
      setIsEditing(false);
      toast.success(message || "Your profile has been updated.");
      await fetchCurrentUser();
    } catch (error) {
        console.log(error);
      toast.error("Could not save your profile. Please try again.");
    }
  }

  function cancelEditing() {
    setFormData(profile);
    setIsEditing(false);
  }

  function openSection(nextSection) {
  setSection(nextSection);
  setIsEditing(false);

  navigate(`/account?section=${nextSection}`, {
    replace: true,
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

 function goBack() {
  if (isEditing) {
    cancelEditing();
    return;
  }

  setSection("menu");
  navigate("/account", { replace: true });
}

  const handleLogout = async()=>{
    setIsLogout(true);
    await logout(); 
    navigate("/signin")
    setIsLogout(false);
}

  const whatsappLink = `https://wa.me/${WHATSAPP_NUMBER}`;
  const emailLink = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
  "UNIQUECO Customer Support"
)}`;

  if (googleMode) { 
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F7FB]">
      <p className="text-sm font-medium text-[#155EEF]">
        Verifying your account...
      </p>
    </div>
  );
}
  return (
    <main className="min-h-screen bg-[#F5F7FB] pb-8">
      <div className="mx-auto w-full max-w-4xl px-4 py-5 sm:px-6 sm:py-8">
        {/* Page heading */}
        <div className="mb-5 flex items-center gap-3 sm:mb-6">
          {section !== "menu" && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={goBack}
              aria-label="Back to account menu"
              className="size-9 shrink-0 bg-white"
            >
              <ArrowLeft className="size-4" />
            </Button>
          )}

          <div className="min-w-0">
            <h1 className="text-xl font-bold text-[#0B1F3A] sm:text-2xl">
              {section === "menu" && "My Account"}
              {section === "profile" && "My Profile"}
              {section === "orders" && "My Orders"}
            </h1>

            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              {section === "menu" &&
                "Manage your UNIQUECO shopping account"}
              {section === "profile" &&
                "View and update your personal information"}
              {section === "orders" &&
                "View your orders and track your purchases"}
            </p>
          </div>
        </div>

        {/* Main account menu */}
        {section === "menu" && (
          <div className="space-y-3 sm:space-y-4">
            {/* Welcome card */}
            <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-blue-50">
                    <UserRound className="size-6 text-[#155EEF]" />
                  </div>

                  <div className="min-w-0">
                    <h2 className="truncate text-base font-bold text-[#0B1F3A]">
                      {profile.fullName
                        ? `Welcome, ${profile.fullName}`
                        : "Welcome to UNIQUECO"}
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                      {profile.email ||
                        "Manage your shopping account"}
                    </p>
                  </div>
                </div>

                {/* Mobile only: hidden on desktop */}
                {user?
                <Button
                  variant="destructive"
                  size="lg"
                  className="w-full sm:hidden"
                  onClick={handleLogout}
                >
                    <LogOut size={16} />
                    Logout
                    </Button>
                :
                <div className="grid grid-cols-2 gap-2 sm:hidden">
                  <Link
                    to="/signin"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#155EEF] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    <LogIn className="size-4" />
                    Login
                  </Link>

                  <Link
                    to="/signup"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#155EEF] bg-white px-4 py-2.5 text-sm font-semibold text-[#155EEF] transition hover:bg-blue-50"
                  >
                    <UserRound className="size-4" />
                    Sign Up
                  </Link>
                </div>
                }
              </div>
            </section>

            {/* My Account */}
            <SectionCard title="My Account">
              <div className="divide-y divide-gray-100">
                <MenuRow
                  icon={UserRound}
                  label="My Profile"
                  description="Manage your name and contact details"
                  onClick={() => openSection("profile")}
                />

                <MenuRow
                  icon={MapPin}
                  label="Address Book"
                  description="View or update your delivery address"
                  onClick={() => openSection("profile")}
                />

                <MenuRow
                  icon={Settings}
                  label="Account Settings"
                  description="Update your personal information"
                  onClick={() => openSection("profile")}
                />
              </div>
            </SectionCard>

            {/* My Shopping */}
            <SectionCard title="My Shopping">
              <div className="divide-y divide-gray-100">
                <MenuRow
                  icon={Package}
                  label="My Orders"
                  description="View your order history"
                  onClick={() => navigate("/orders")}
                  trailing={
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-[#155EEF]">
                        {orderCount}
                      </span>
                      <ChevronRight className="size-4 text-gray-400" />
                    </div>
                  }
                />

                <MenuRow
                  icon={Heart}
                  label="My Wishlist"
                  description="Products you have saved"
                  to="/wishlist"
                  trailing={
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-[#155EEF]">
                        {wishlistCount}
                      </span>
                      <ChevronRight className="size-4 text-gray-400" />
                    </div>
                  }
                />

                <MenuRow
                  icon={ShoppingCart}
                  label="My Cart"
                  description="Review products in your cart"
                  to="/cart"
                  trailing={
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-[#155EEF]">
                        {cartCount}
                      </span>
                      <ChevronRight className="size-4 text-gray-400" />
                    </div>
                  }
                />

                <MenuRow
                  icon={ShoppingBag}
                  label="Continue Shopping"
                  description="Explore products in our store"
                  to="/categories"
                />
              </div>
            </SectionCard>

            {/* Customer Care */}
            <SectionCard title="Customer Care">
              <div className="divide-y divide-gray-100">
                <MenuRow
                  icon={MessageCircle}
                  label="Chat with us on WhatsApp"
                  description="+234 805 270 4415"
                  to={whatsappLink}
                />

                <MenuRow
                  icon={Mail}
                  label="Email Support"
                  description={SUPPORT_EMAIL}
                  to={emailLink}
                  iconColor="text-blue-600"
                />

                <MenuRow
                  icon={Phone}
                  label="Contact Us"
                  description="Get in touch with UNIQUECO"
                  to="/contact"
                />

                <MenuRow
                  icon={Headphones}
                  label="Help & Support"
                  description="Get help with your shopping"
                  to="/faqs"
                />
              </div>
            </SectionCard>

            {/* Information and policies */}
            <SectionCard title="Information & Policies">
              <div className="divide-y divide-gray-100">
                {informationItems.map((item) => (
                  <MenuRow
                    key={item.to}
                    icon={item.icon}
                    label={item.label}
                    description={item.description}
                    to={item.to}
                  />
                ))}

                
              </div>
            </SectionCard>

            {/* Contact shortcuts */}
            <section className="rounded-xl border border-gray-200 bg-white p-4">
              <p className="text-sm font-bold text-[#0B1F3A]">
                Need help with your order?
              </p>

              <p className="mt-1 text-xs leading-5 text-gray-500">
                Contact UNIQUECO for help with orders, delivery,
                payments, or returns.
              </p>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#155EEF] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <MessageCircle className="size-4" />
                  WhatsApp Us
                </a>

                <a
                  href={emailLink}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] hover:bg-gray-50"
                >
                  <Mail className="size-4" />
                  Send an Email
                </a>
              </div>
            </section>
          </div>
        )}

        {/* Profile section */}
        {section === "profile" && (
          <SectionCard
            title="Personal Information"
            action={
              !isEditing ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                  className="gap-2"
                >
                  <Pencil className="size-3.5" />
                  Edit
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={cancelEditing}
                  className="gap-2"
                >
                  <X className="size-3.5" />
                  Cancel
                </Button>
              )
            }
          >
            <form onSubmit={saveProfile} className="space-y-4 p-0 sm:p-1">
              <div className="space-y-1.5">
                <label
                  htmlFor="account-full-name"
                  className="text-sm font-medium text-[#0B1F3A]"
                >
                  Full Name
                </label>

                <Input
                  id="account-full-name"
                  value={formData.fullName || ""}
                  onChange={(event) =>
                    updateField("fullName", event.target.value)
                  }
                  placeholder="Enter your full name"
                  disabled={!isEditing}
                  autoComplete="name"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="account-email"
                  className="text-sm font-medium text-[#0B1F3A]"
                >
                  Email Address
                </label>

                <Input
                  id="account-email"
                  type="email"
                  value={formData.email || ""}
                  onChange={(event) =>
                    updateField("email", event.target.value)
                  }
                  placeholder="Enter your email address"
                  disabled={!isEditing}
                  autoComplete="email"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="account-phone"
                  className="text-sm font-medium text-[#0B1F3A]"
                >
                  Phone Number
                </label>

                <Input
                  id="account-phone"
                  type="tel"
                  value={formData.phone || ""}
                  onChange={(event) =>
                    updateField("phone", event.target.value)
                  }
                  placeholder="Enter your phone number"
                  disabled={!isEditing}
                  autoComplete="tel"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="account-address"
                  className="text-sm font-medium text-[#0B1F3A]"
                >
                  Delivery Address
                </label>

                <textarea
                  id="account-address"
                  value={formData.address || ""}
                  onChange={(event) =>
                    updateField("address", event.target.value)
                  }
                  placeholder="Enter your delivery address"
                  disabled={!isEditing}
                  rows={3}
                  className="w-full rounded-md border border-gray-200 bg-white px-3 py-3 text-base text-[#0B1F3A] outline-none placeholder:text-gray-400 focus-visible:ring-2 focus-visible:ring-[#155EEF] disabled:bg-gray-50 disabled:text-gray-500 sm:py-2 sm:text-sm"
                />
              </div>

              {isEditing && (
                <Button
                  type="submit"
                  className="w-full gap-2 bg-[#155EEF] hover:bg-blue-700"
                >
                  <Save className="size-4" />
                  Save Changes
                </Button>
              )}

              <p className="text-xs leading-5 text-gray-500">
                Your profile information is saved to your UNIQUECO account.
              </p>
            </form>
          </SectionCard>
        )}

        {/* Orders section */}
        {section === "orders" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-3 sm:p-4">
              <div>
                <p className="text-sm font-bold text-[#0B1F3A]">
                  Order History
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {orderCount} {orderCount === 1 ? "order" : "orders"} saved
                </p>
              </div>

              <Package className="size-6 text-[#155EEF]" />
            </div>

            {ordersLoading ? (
                <div className="rounded-xl border bg-white p-10 text-center">
                  <p className="text-sm text-gray-500">
                    Loading your orders...
                  </p>
                </div>
              ) : ordersError ? (
                <div className="rounded-xl border bg-white p-8 text-center">
                  <p className="text-sm text-red-600">{ordersError}</p>

                  <Button
                    variant="outline"
                    className="mt-3"
                    onClick={() => window.location.reload()}
                  >
                    Try Again
                  </Button>
                </div>
              ) : orderCount === 0 ? (
              <div className="rounded-xl border border-gray-200 bg-white px-4 py-10 text-center sm:px-5 sm:py-12">
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-blue-50">
                  <Package className="size-7 text-[#155EEF]" />
                </div>

                <h2 className="mt-4 text-base font-bold text-[#0B1F3A]">
                  No orders yet
                </h2>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                  When you place an order, your order history will appear here.
                </p>

                <Link
                  to="/categories"
                  className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#155EEF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Start Shopping
                </Link>
              </div>
            ) : (
              orders.map((order, index) => {
                const orderId = getOrderId(order) || `order-${index + 1}`;

                const createdAt =
                  order?.createdAt ||
                  order?.$createdAt ||
                  order?.created_at ||
                  order?.date ||
                  order?.orderDate;

                return (
                  <article
                    key={orderId}
                    className="rounded-xl border border-gray-200 bg-white p-3 sm:p-4"
                  >
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start sm:gap-3">
                      <div className="min-w-0">
                        <p className="break-all text-sm font-bold text-[#0B1F3A]">
                          Order #{orderId}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Placed on {formatDate(createdAt)}
                        </p>

                        <p className="mt-2 text-base font-bold text-[#155EEF]">
                          {formatCurrency(getOrderTotal(order))}
                        </p>
                      </div>

                      <span className="w-fit max-w-full rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-[#155EEF]">
                        {String(getOrderStatus(order)).replaceAll("_", " ")}
                      </span>
                    </div>

                    <div className="mt-4 border-t border-gray-100 pt-3">
                      <Link
                        to={`/orders/${encodeURIComponent(orderId)}`}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#155EEF] hover:underline"
                      >
                        View Order Details
                        <ChevronRight className="size-4" />
                      </Link>
                    </div>
                  </article>
                );
              })
            )}

            <div className="pt-2">
              <Link
                to="/categories"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#155EEF] hover:underline"
              >
                <ShoppingBag className="size-4" />
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}