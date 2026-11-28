
import { createBrowserRouter } from "react-router";
import StoreLayout from "@/layouts/StoreLayout";
import HomePage from "@/features/home/HomePage";
import CategoryPage from "@/features/catalog/CategoryPage"
import ProductDetailsPage from "@/features/catalog/ProductDetailsPage";
import SignInPage from "@/features/auth/SignInPage";
import SignUpPage from "@/features/auth/SignUpPage";
import ForgotPasswordPage from "@/features/auth/ForgotPasswordPage";
import VerifyPhonePage from "@/features/auth/VerifyPhonePage";
import CartPage from "@/features/cart/CartPage";
import CategoriesPage from "@/features/catalog/CategoriesPage";
import SearchPage from "@/features/catalog/SearchPage";
import CheckoutPage from "@/features/checkout/CheckoutPage";
import OrdersPage from "@/features/orders/OrdersPage";
import OrderDetailsPage from "@/features/orders/OrderDetailsPage";
import AccountPage from "@/features/account/AccountPage";
import WishlistPage from "@/features/wishlist/WishlistPage";
import ContactPage from "@/features/info/ContactPage";
import AboutPage from "@/features/info/AboutPage";
import FAQsPage from "@/features/info/FAQsPage";
import ShippingPage from "@/features/info/ShippingPage";
import ReturnsPage from "@/features/info/ReturnsPage";
import PrivacyPolicyPage from "@/features/info/PrivacyPolicyPage";
import TermsPage from "@/features/info/TermsPage";
import AuthSuccessPage from "@/features/auth/AuthSuccessPage";
import AuthFailurePage from "@/features/auth/AuthFailurePage";
import ResetPasswordPage from "@/features/auth/ResetPasswordPage";

// Admin


import AdminLayout from "@/features/admin/AdminLayout";
import AdminDashboard from "@/features/admin/AdminDashboard";
import AdminProductsPage from "@/features/admin/AdminProductsPage";
import AdminOrdersPage from "@/features/admin/AdminOrdersPage";
import AdminCustomersPage from "@/features/admin/AdminCustomersPage";
import AdminAnalyticsPage from "@/features/admin/AdminAnalyticsPage";
import AdminSettingsPage from "@/features/admin/AdminSettingsPage";
import AdminTransactionsPage from "@/features/admin/AdminTransactionsPage";
import AdminNewsletterPage from "@/features/admin/AdminNewsletterPage";
import AdminRoute from "@/components/shared/AdminRoute";
import AdminContactPage from "@/features/admin/AdminContactPage";
import AuthCallbackPage from "@/features/auth/AuthCallbackPage";

const router = createBrowserRouter([
  {
    path: "/",
    Component: StoreLayout,
    children: [
      {index: true, Component: HomePage},
      {path: "category/:slug", Component: CategoryPage,},
      {path: "product/:slug", Component: ProductDetailsPage,},
      { path: "signin", Component: SignInPage },
      { path: "signup", Component: SignUpPage },
      { path: "forgot-password", Component: ForgotPasswordPage },
      { path: "verify-phone", Component: VerifyPhonePage },
      { path: "cart", Component: CartPage },
      { path: "categories", Component: CategoriesPage,},
      {path: "search", Component: SearchPage,},
      {path: "checkout",Component: CheckoutPage,},
      { path: "orders", Component: OrdersPage },
      { path: "orders/:orderId", Component: OrderDetailsPage },
      { path: "account", Component: AccountPage },
      { path: "wishlist", Component: WishlistPage },
      { path: "contact", Component: ContactPage },
      { path: "about", Component: AboutPage },
      { path: "faqs", Component: FAQsPage },
      { path: "shipping", Component: ShippingPage },
      { path: "returns", Component: ReturnsPage },
      { path: "privacy-policy", Component: PrivacyPolicyPage },
      { path: "terms", Component: TermsPage },
      { path: "reset-password", Component: ResetPasswordPage },
      
      
    ],
  },


  {
  path: "/auth/success",
  Component: AuthSuccessPage,
},
{
    path: "/auth/callback",
    Component: AuthCallbackPage,
  },
{
  path: "/auth/failure",
  Component: AuthFailurePage,
},

//   Admin

  {
  path: "/admin",
  Component: AdminRoute,
  children: [
    {
      Component: AdminLayout,
      children: [
        { index: true, Component: AdminDashboard },
        { path: "products", Component: AdminProductsPage },
        { path: "orders", Component: AdminOrdersPage },
        { path: "customers", Component: AdminCustomersPage },
        { path: "analytics", Component: AdminAnalyticsPage },
        { path: "settings", Component: AdminSettingsPage },
        { path: "transactions", Component: AdminTransactionsPage },
        { path: "newsletter", Component: AdminNewsletterPage },
        { path: "contact", Component: AdminContactPage },
      ],
    },
  ],
},
]);

export default router;







