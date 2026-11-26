import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  clearAllNotifications,
  createNotification,
  getProducts,
  getContactMessages
} from "@/lib/actions";
import {
  client,
  databaseId,
  notificationsTblId,
  orderTblId,
  productTblId,
} from "@/lib/appwrite";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  BarChart3,
  Settings,
  Mail,
  MessageSquare,
  Menu,
  X,
  Search,
  Bell,
  Store,
  ChevronRight,
  PanelLeftClose,
  CheckCheck,
  ReceiptText,
  Trash2,
  Section,
} from "lucide-react";

import { IsAdmin } from "@/lib/auth";
import useAuth from "@/stores/authStore";

const navigation = [
  { label: "Overview", path: "/admin", icon: LayoutDashboard, end: true },
  { label: "Products", path: "/admin/products", icon: Package },
  { label: "Orders", path: "/admin/orders", icon: ShoppingCart },
  { label: "Customers", path: "/admin/customers", icon: Users },
  { label: "Analytics", path: "/admin/analytics", icon: BarChart3 },
  {label: "Transactions", path: "/admin/transactions", icon: ReceiptText,},
  { label: "Newsletter", path: "/admin/newsletter", icon: Mail },
  { label: "Contact Messages", path: "/admin/contact", icon: MessageSquare },
  { label: "Settings", path: "/admin/settings", icon: Settings },
  
];

function createShortNotificationId(value) {
  let hash = 2166136261;

  for (let i = 0; i < value.length; i++) {
    hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
  }

  return (hash >>> 0).toString(36);
}

export default function AdminLayout() {
  const logout = useAuth((state) => state.logout);
  const [authChecked, setAuthChecked] = useState(false);

const navigate = useNavigate();

useEffect(() => {
  let active = true;

  async function verifyAdmin() {
    try {
      const isAdmin = await IsAdmin();

      if (!active) return;

      if (!isAdmin) {
        useAuth.getState().logout();
        navigate("/signin", { replace: true });
        return;
      }

      setAuthChecked(true);
    } catch (error) {
      console.error("Admin authentication failed:", error);
      navigate("/signin", { replace: true });
    }
  }

  verifyAdmin();

  return () => {
    active = false;
  };
}, [navigate]);


    useEffect(() => {
    let active = true;

    async function loadNotifications() {
      try {
        const data = await getNotifications();

        if (active) {
          setNotifications(data);
        }
      } catch (error) {
        console.error("Failed to load notifications:", error);
      } finally {
        if (active) {
          setNotificationsLoading(false);
        }
      }
    }

    loadNotifications();

    const unsubscribe = client.subscribe(
      [`databases.${databaseId}.collections.${notificationsTblId}.documents`],
      () => {
        loadNotifications();
      },
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);
  useEffect(() => {
  const unsubscribe = client.subscribe(
    [`databases.${databaseId}.collections.${orderTblId}.documents`],
    async (response) => {
      const order = response.payload;
      if (!order?.$id) return;

      const isNewOrder = response.events.some((event) =>
        event.endsWith(".create"),
      );

      const isCancelledOrder =
        response.events.some((event) => event.endsWith(".update")) &&
        order.orderStatus === "cancelled";

      let type = "";
      let title = "";
      let message = "";

      if (isNewOrder) {
        type = "new_order";
        title = "New order received";
        message = `A new order (${order.$id}) has been placed.`;
      } else if (isCancelledOrder) {
        type = "order_cancelled";
        title = "Order cancelled";
        message = `Order ${order.$id} has been cancelled.`;
      } else {
        return;
      }

      const eventKey = `${type}:${order.$id}`;

      if (processedOrderEvents.current.has(eventKey)) return;

      processedOrderEvents.current.add(eventKey);

      try {
        await createNotification({
          title,
          message,
          type,
          relatedId: order.$id,
          notificationId: createShortNotificationId(
           `order_${type}_${order.$id}`,
         ),
        });
      } catch (error) {
        processedOrderEvents.current.delete(eventKey);
        console.error("Failed to create order notification:", error);
      }
    },
  );

  return () => unsubscribe();
}, []);

useEffect(() => {
  let active = true;

  async function loadInitialStock() {
  try {
    const products = await getProducts();

    console.log("INITIAL PRODUCTS:", products);

    if (!active) return;

    const stockMap = new Map();

    products.forEach((product) => {
      stockMap.set(product.$id, Number(product.stock ?? 0));
    });

    previousStock.current = stockMap;

    console.log("INITIAL STOCK MAP:", [...stockMap.entries()]);
  } catch (error) {
    console.error("Failed to load initial product stock:", error);
  }
}

  loadInitialStock();

  const unsubscribe = client.subscribe(
    [`databases.${databaseId}.collections.${productTblId}.documents`],
    async (response) => {
      const product = response.payload;
      console.log("REALTIME PRODUCT EVENT:", response.events);
console.log("PRODUCT DATA:", product);

      if (!product?.$id) return;

      const newStock = Number(product.stock ?? 0);
      const oldStock = previousStock.current.get(product.$id);
      console.log("STOCK COMPARISON:", {
  productId: product.$id,
  oldStock,
  newStock,
});
      

      // Save the latest stock for the next update.
      previousStock.current.set(product.$id, newStock);

      // Ignore the first event if previous stock is unknown.
      if (oldStock === undefined) return;

      let type = "";
      let title = "";
      let message = "";

      if (oldStock > 0 && newStock === 0) {
        type = "out_of_stock";
        title = "Product out of stock";
        message = `${product.name || "A product"} is now out of stock.`;
      } else if (oldStock > 5 && newStock <= 5 && newStock > 0) {
        type = "low_stock";
        title = "Low stock alert";
        message = `${product.name || "A product"} has only ${newStock} units remaining.`;
      } else {
        return;
      }

      try {
        await createNotification({
          title,
          message,
          type,
          relatedId: product.$id,
          notificationId: createShortNotificationId(
            `product_${type}_${product.$id}_${product.$updatedAt}`,
          ),
        });
      } catch (error) {
        console.error("Failed to create stock notification:", error);
      }
    },
  );

  return () => {
    active = false;
    unsubscribe();
  };
}, []);
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [newContactCount, setNewContactCount] = useState(0);
  const processedOrderEvents = useRef(new Set());
  const previousStock = useRef(new Map());
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const location = useLocation();

  useEffect(() => {
  let active = true;

  async function loadNewContactCount() {
    try {
      const messages = await getContactMessages();

      if (active) {
        setNewContactCount(
          messages.filter((message) => message.status === "New").length
        );
      }
    } catch (error) {
      console.error("Failed to load new contact count:", error);
    }
  }

  loadNewContactCount();

  return () => {
    active = false;
  };
}, [location.pathname]);

  const currentPage =
    navigation.find((item) =>
      item.end
        ? location.pathname === item.path
        : location.pathname.startsWith(item.path),
    )?.label ?? "Admin";

  const searchResults = navigation.filter((item) =>
    item.label.toLowerCase().includes(searchText.trim().toLowerCase()),
  );

  const unreadCount = notifications.filter(
  (item) => !item.isRead,
).length;

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  function goToSection(path) {
    navigate(path);
    setSearchOpen(false);
    setNotificationOpen(false);
    setSearchText("");
    closeMobileMenu();
  }

  function toggleSearch() {
    setSearchOpen((open) => !open);
    setNotificationOpen(false);
  }

  function toggleNotifications() {
    setNotificationOpen((open) => !open);
    setSearchOpen(false);
  }

    if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-slate-500">
          Verifying admin access...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-slate-800">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={closeMobileMenu}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(85vw,300px)] flex-col border-r border-slate-200 bg-white transition-transform duration-300 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-slate-100 px-4 sm:h-[76px] sm:px-5">
          <Link
            to="/admin"
            onClick={closeMobileMenu}
            className="flex items-center gap-3"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#155EEF] text-white">
              <Store size={22} />
            </span>
            <span>
              <span className="block text-lg font-extrabold tracking-tight text-[#0B1F3A]">
                UNIQUECO
              </span>
              <span className="block text-xs text-slate-500">
                Admin Dashboard
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close menu"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-3 pt-5 sm:px-4 sm:pt-7">
          <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Store management
          </p>
          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                   `flex min-h-12 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                      isActive
                        ? "bg-blue-50 text-[#155EEF]"
                        : "text-slate-600 hover:bg-slate-50 hover:text-[#0B1F3A]"
                    }`
                  }
                >
                  <Icon size={19} />
                  <span className="flex-1">{item.label}</span>
                   {item.path === "/admin/contact" && newContactCount > 0 && (
                     <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                       {newContactCount > 99 ? "99+" : newContactCount}
                     </span>
                   )}

                   {location.pathname === item.path && (
                     <ChevronRight size={16} />
                   )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-3 sm:p-4">
          <div className="rounded-2xl bg-[#0B1F3A] p-4 text-white">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
              <PanelLeftClose size={19} />
            </div>
            <p className="text-sm font-semibold">Your store, at a glance</p>
            <p className="mt-1 text-xs leading-5 text-slate-300">
              Manage your products and orders from one place.
            </p>
            <Link
              to="/"
              className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-white px-3 py-2.5 text-sm font-semibold text-[#0B1F3A] transition hover:bg-blue-50"
            >
              <Store size={16} />
              Visit Store
            </Link>
          </div>
          <p className="mt-4 text-center text-xs text-slate-400">
            UNIQUECO Admin · Preview
          </p>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[270px]">
        <header className="sticky top-0 z-30 flex min-h-[68px] items-center justify-between gap-1 border-b border-slate-200 bg-white/95 px-2 backdrop-blur sm:min-h-[76px] sm:gap-2 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 sm:h-11 sm:w-11 lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] text-slate-500 sm:text-sm">
                UNIQUECO / Admin
              </p>
              <h1 className="truncate text-base font-bold text-[#0B1F3A] sm:text-xl">
                {currentPage}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={toggleSearch}
              aria-label="Search admin"
              aria-expanded={searchOpen}
              className={`flex h-10 w-10 items-center justify-center rounded-xl border sm:h-11 sm:w-11 ${
                searchOpen
                  ? "border-blue-200 bg-blue-50 text-[#155EEF]"
                  : "border-slate-200 text-slate-500 hover:bg-slate-50"
              }`}
            >
              <Search size={19} />
            </button>

            <button
              type="button"
              onClick={toggleNotifications}
              aria-label="Open notifications"
              aria-expanded={notificationOpen}
              className={`relative flex h-10 w-10 items-center justify-center rounded-xl border sm:h-11 sm:w-11 ${
                notificationOpen
                  ? "border-blue-200 bg-blue-50 text-[#155EEF]"
                  : "border-slate-200 text-slate-500 hover:bg-slate-50"
              }`}
            >
              <Bell size={19} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            <div className="hidden h-9 w-px bg-slate-200 sm:block" />

            <div
              title="Admin profile preview"
              className="hidden h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-[#155EEF] sm:flex"
            >
              A
            </div>

            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate("/signin", { replace: true });
              }}
              className="flex h-10 shrink-0 items-center justify-center rounded-xl border border-red-200 px-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 sm:h-11 sm:px-3 sm:text-sm"
            >
              Logout
            </button>
          </div>
        </header>


        {/* Search panel */}
        {searchOpen && (
          <section className="relative z-20 border-b border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="mx-auto max-w-3xl">
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 focus-within:border-[#155EEF] focus-within:ring-2 focus-within:ring-blue-100">
                <Search size={19} className="shrink-0 text-slate-400" />
                <input
                  autoFocus
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setSearchOpen(false);
                    if (event.key === "Enter" && searchResults.length > 0) {
                      goToSection(searchResults[0].path);
                    }
                  }}
                  placeholder="Search admin sections..."
                  aria-label="Search admin sections"
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchText("");
                    setSearchOpen(false);
                  }}
                  aria-label="Close search"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>

              <p className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Admin sections
              </p>

              <div className="grid gap-1 sm:grid-cols-2">
                {searchResults.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      type="button"
                      key={item.path}
                      onClick={() => goToSection(item.path)}
                      className="flex items-center gap-3 rounded-xl p-3 text-left hover:bg-blue-50"
                    >
                      <Icon size={19} className="text-[#155EEF]" />
                      <span className="text-sm font-medium">{item.label}</span>
                      <ChevronRight size={16} className="ml-auto text-slate-400" />
                    </button>
                  );
                })}
                {searchResults.length === 0 && (
                  <p className="p-3 text-sm text-slate-500">
                    No matching admin sections found.
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Notifications panel */}
        {/* Notifications panel */}
{notificationOpen && (
  <section className="relative z-20 border-b border-slate-200 bg-white p-4 shadow-sm sm:p-6">
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-[#0B1F3A]">Notifications</h2>
          <p className="mt-1 text-xs text-slate-500">
            {unreadCount} unread notifications
          </p>
        </div>

       <div className="flex items-center gap-1">
         <button
           type="button"
           onClick={async () => {
             try {
               await markAllNotificationsAsRead();
               setNotifications((previous) =>
                 previous.map((item) => ({ ...item, isRead: true })),
               );
           } catch (error) {
             console.error("Failed to mark notifications as read:", error);
           }
         }}
         disabled={unreadCount === 0}
         className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#155EEF] hover:bg-blue-50 disabled:opacity-40"
         >
           <CheckCheck size={16} />
           Mark all read
         </button>

         <button
           type="button"
           onClick={async () => {
             if (!window.confirm("Are you sure you want to delete all notifications?")) {
               return;
             }

             try {
               await clearAllNotifications();
               setNotifications([]);
             } catch (error) {
               console.error("Failed to clear notifications:", error);
             }
           }}
           disabled={notifications.length === 0}
           className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-40"
         >
           <Trash2 size={16} />
           Clear all
         </button>
       </div>
      </div>

      <div className="mt-4 divide-y divide-slate-100">
        {notificationsLoading ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Loading notifications...
          </p>
        ) : notifications.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            You're all caught up. No notifications yet.
          </p>
        ) : (
          notifications.map((item) => (
            <div
              key={item.$id}
              className="flex items-start gap-3 rounded-lg px-2 py-4 hover:bg-slate-50"
            >
              <span
                className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                  item.isRead ? "bg-slate-200" : "bg-[#155EEF]"
                }`}
              />

              <button
                type="button"
                onClick={async () => {
                  if (item.isRead) return;

                  try {
                    await markNotificationAsRead(item.$id);
                    setNotifications((previous) =>
                      previous.map((notification) =>
                        notification.$id === item.$id
                          ? { ...notification, isRead: true }
                          : notification,
                      ),
                    );
                  } catch (error) {
                    console.error(error);
                  }
                }}
                className="min-w-0 flex-1 text-left"
              >
                <span className="block text-sm font-semibold text-[#0B1F3A]">
                  {item.title}
                </span>
                <span className="mt-1 block text-sm leading-5 text-slate-500">
                  {item.message}
                </span>
                <span className="mt-1 block text-xs text-slate-400">
                  {new Date(item.$createdAt).toLocaleString()}
                </span>
              </button>

             <div className="flex shrink-0 items-center gap-2">
            {item.isRead && (
              <span className="text-xs text-slate-400">Read</span>
            )}

            <button
              type="button"
              title="Delete notification"
              onClick={async () => {
                try {
                  await deleteNotification(item.$id);
                  setNotifications((previous) =>
                    previous.filter((notification) => notification.$id !== item.$id),
                  );
                } catch (error) {
                  console.error("Failed to delete notification:", error);
                }
              }}
              className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 size={16} />
            </button>
          </div>
            </div>
          ))
        )}
      </div>
    </div>
  </section>
)}

        <main className="mx-auto w-full max-w-[1600px] p-3 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
