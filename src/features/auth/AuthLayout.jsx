
import { Link } from "react-router";

export default function AuthLayout({ children, subtitle }) {
  return (
    <main className="min-h-screen bg-[#F5F7FB]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-5 sm:px-8">
          <Link to="/" className="text-2xl font-extrabold tracking-tight text-[#155EEF]">
            UNIQUECO<span className="text-[#0B1F3A]">.</span>
          </Link>
          <span className="ml-auto text-sm text-slate-500">
            {subtitle}
          </span>
        </div>
      </header>

      <div className="mx-auto grid min-h-[calc(100vh-64px)] max-w-7xl items-center gap-10 px-4 py-8 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-12">
        <section className="hidden lg:block">
          <div className="max-w-xl">
            <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-[#155EEF]">
              Welcome to UNIQUECO
            </span>

            <h1 className="mt-7 text-5xl font-extrabold leading-tight tracking-tight text-[#0B1F3A] xl:text-6xl">
              Everything you need.
              <span className="block text-[#155EEF]">
                All in one place.
              </span>
            </h1>

            <p className="mt-6 max-w-md text-lg leading-8 text-slate-500">
              Discover great products, save your favourites,
              manage delivery addresses, and keep your orders
              organized in one convenient account.
            </p>

            <div className="mt-10 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-2xl font-bold text-[#155EEF]">01</p>
                <p className="mt-2 text-sm font-semibold text-[#0B1F3A]">
                  Easy shopping
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Find products and manage your cart.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-2xl font-bold text-[#155EEF]">02</p>
                <p className="mt-2 text-sm font-semibold text-[#0B1F3A]">
                  Your account
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Keep your profile and addresses together.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-md">
          {children}
        </section>
      </div>
    </main>
  );
}
