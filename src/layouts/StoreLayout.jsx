
import { Navbar } from "@/components/shared/Header";
import { Outlet, useLocation } from "react-router";
import Footer from "./Footer";
import MobileBottomNav from "./MobileBottomNav";

export default function StoreLayout() {
  const { pathname, search } = useLocation();
const accountSection = new URLSearchParams(search).get("section");

  const isProductDetailsPage = pathname.startsWith("/product/");
const isAccountSubpage =
  pathname.startsWith("/account/") ||
  (pathname === "/account" &&
    Boolean(accountSection) &&
    accountSection !== "menu") ||
  pathname === "/orders" ||
  pathname.startsWith("/orders/");

const isInformationPage = [
  "/contact",
  "/about",
  "/faqs",
  "/shipping",
  "/returns",
  "/privacy-policy",
  "/terms",
].includes(pathname);

const hideMobileNav =
  isProductDetailsPage || isAccountSubpage || isInformationPage;

  return (
    <>
      <Navbar />

      <main className={`min-h-[60vh] ${hideMobileNav ? "" : "pb-20 sm:pb-0"}`}>
        <Outlet />
      </main>

      <div className="hidden sm:block">
        <Footer />
      </div>

      {!hideMobileNav && <MobileBottomNav />}
    </>
  );
}
