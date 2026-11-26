
import { useEffect, useState } from "react";
import {
  Truck,
  Coins,
  CreditCard,
  ShoppingBag,
  Save,
  RotateCcw,
  CheckCircle2,
  Settings2,
  Store,
} from "lucide-react";

import {
  getStoreSettings,
  saveStoreSettings,
} from "@/lib/actions";

const defaultSettings = {
  storeEmail: "support@uniqueco.com",
  storePhone: "",
  storeAddress: "",
  currency: "NGN",
  currencySymbol: "₦",
  shippingFee: "1000",
  enableFreeDelivery: false,
  deliveryEstimate: "3–5 business days",
  enableCashOnDelivery: true,
  enablePaystack: true,
  enableTax: false,
  taxRate: "7.5",
  orderPrefix: "UNC",
  lowStockThreshold: "5",
};

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:py-2.5";

const labelClass = "text-sm font-medium text-slate-700";

function SettingsCard({ icon: Icon, title, description, children }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-start gap-3 border-b border-slate-100 p-4 sm:p-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
          <Icon size={20} />
        </div>

        <div>
          <h2 className="font-semibold text-slate-900">{title}</h2>
          <p className="mt-1 text-sm leading-5 text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <div className="grid gap-4 p-4 sm:grid-cols-2 sm:gap-5 sm:p-6">
        {children}
      </div>
    </section>
  );
}

function Field({ label, hint, children }) {
  return (
    <div className="min-w-0">
      <label className={labelClass}>{label}</label>
      {children}
      {hint && (
        <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}

function Toggle({ label, description, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-slate-200 p-3.5 sm:gap-4 sm:p-4">
      <span className="min-w-0">
        <span className="block text-sm font-medium text-slate-800">
          {label}
        </span>

        <span className="mt-1 block text-xs leading-5 text-slate-500">
          {description}
        </span>
      </span>

      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-blue-600"
      />
    </label>
  );
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({ ...defaultSettings });
  const [saved, setSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  // Fetch the latest settings from Appwrite when the page opens.
  useEffect(() => {
    let cancelled = false;

    async function loadSettings() {
      try {
        const savedSettings = await getStoreSettings();

        if (!cancelled) {
          setSettings({
            ...defaultSettings,
            ...(savedSettings || {}),
          });
        }
      } catch (error) {
        console.error("Failed to fetch settings from Appwrite:", error);
      } finally {
        if (!cancelled) {
          setLoaded(true);
        }
      }
    }

    loadSettings();

    return () => {
      cancelled = true;
    };
  }, []);

  function updateSetting(name, value) {
    setSettings((current) => ({
      ...current,
      [name]: value,
    }));

    setSaved(false);
  }

  // Save settings to Appwrite without refreshing the page.
  const handleSave = async (event) => {
    event.preventDefault();

    if (saving) return;

    setSaving(true);
    setSaved(false);

    try {
      await saveStoreSettings(settings);

      console.log("Settings successfully saved to Appwrite.");

      setSaved(true);
    } catch (error) {
      console.error("Failed to save settings:", error);
      alert(error.message || "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  };

  // Reset settings and save the default values to Appwrite.
  const handleReset = async () => {
    if (saving) return;

    const confirmed = window.confirm(
      "Are you sure you want to reset all store settings to their default values?"
    );

    if (!confirmed) return;

    setSaving(true);
    setSaved(false);

    try {
      await saveStoreSettings(defaultSettings);

      setSettings({ ...defaultSettings });
      setSaved(true);

      console.log("Settings successfully reset in Appwrite.");
    } catch (error) {
      console.error("Failed to reset settings:", error);
      alert(error.message || "Unable to reset settings.");
    } finally {
      setSaving(false);
    }
  };

  const money = (amount) => {
    const number = Number(amount);

    if (!Number.isFinite(number)) {
      return `${settings.currencySymbol}0`;
    }

    return `${settings.currencySymbol}${number.toLocaleString("en-NG")}`;
  };

  // Loading screen.
  if (!loaded) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

          <p className="mt-3 text-sm text-slate-500">
            Loading store settings...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-6 pb-8">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Settings2 size={16} />
            Admin / Settings
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Store Settings
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your store details, delivery, currency, and checkout options.
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw size={16} />
            Reset
          </button>

          <button
            type="submit"
            form="uniqueco-settings-form"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save settings"}
          </button>
        </div>
      </div>

      {/* Success message */}
      {saved && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 size={18} />
          Your settings have been saved successfully.
        </div>
      )}

      <form
        id="uniqueco-settings-form"
        onSubmit={handleSave}
        className="space-y-6"
      >
        {/* Store information */}
        <SettingsCard
          icon={Store}
          title="Store information"
          description="The basic information customers use to identify and contact your store."
        >
         
         


          <Field label="Support email">
            <input
              type="email"
              className={inputClass}
              value={settings.storeEmail}
              onChange={(e) => updateSetting("storeEmail", e.target.value)}
              placeholder="support@uniqueco.com"
            />
          </Field>

          <Field label="Phone number">
            <input
              type="tel"
              className={inputClass}
              value={settings.storePhone}
              onChange={(e) => updateSetting("storePhone", e.target.value)}
              placeholder="Enter your business phone"
            />
          </Field>

          <Field label="Store address">
            <textarea
              className={`${inputClass} min-h-24 resize-y`}
              value={settings.storeAddress}
              onChange={(e) => updateSetting("storeAddress", e.target.value)}
              placeholder="Enter your business address"
              rows={3}
            />
          </Field>
        </SettingsCard>

        {/* Delivery settings */}
        <SettingsCard
          icon={Truck}
          title="Delivery settings"
          description="Manage your standard delivery fee and free delivery promotions."
        >
          <Field label="Standard delivery fee">
            <input
              type="number"
              min="0"
              step="0.01"
              className={inputClass}
              value={settings.shippingFee}
              onChange={(e) => updateSetting("shippingFee", e.target.value)}
              required
            />
          </Field>
          <Field label="Enable free delivery promotion">
            <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-3.5 sm:items-center sm:gap-4 sm:p-4">
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Free delivery for all orders
                </p>
                <p className="text-xs text-slate-500">
                  Temporarily remove delivery charges during promotions.
                </p>
              </div>

              <input
                type="checkbox"
                checked={settings.enableFreeDelivery}
                onChange={(e) =>
                  updateSetting("enableFreeDelivery", e.target.checked)
                }
                className="h-5 w-5 accent-[#155EEF]"
              />
            </div>
          </Field>

         

          <Field label="Estimated delivery time">
            <input
              className={inputClass}
              value={settings.deliveryEstimate}
              onChange={(e) =>
                updateSetting("deliveryEstimate", e.target.value)
              }
              placeholder="e.g. 3–5 business days"
              required
            />
          </Field>

         
        </SettingsCard>

        {/* Currency settings */}
        <SettingsCard
          icon={Coins}
          title="Currency and display"
          description="Choose the currency and symbol to display in your admin settings."
        >
          <Field label="Currency">
            <select
              className={inputClass}
              value={settings.currency}
              onChange={(e) => {
                const currency = e.target.value;

                const symbols = {
                  NGN: "₦",
                  USD: "$",
                  GBP: "£",
                  EUR: "€",
                };

                setSettings((current) => ({
                  ...current,
                  currency,
                  currencySymbol: symbols[currency],
                }));

                setSaved(false);
              }}
            >
              <option value="NGN">NGN — Nigerian Naira</option>
              <option value="USD">USD — US Dollar</option>
              <option value="GBP">GBP — British Pound</option>
              <option value="EUR">EUR — Euro</option>
            </select>
          </Field>

          <Field label="Currency symbol">
            <input
              className={inputClass}
              value={settings.currencySymbol}
              onChange={(e) =>
                updateSetting("currencySymbol", e.target.value)
              }
              maxLength={5}
              required
            />
          </Field>

          
        </SettingsCard>

        {/* Payment settings */}
        <SettingsCard
          icon={CreditCard}
          title="Payment options"
          description="Choose which payment methods you intend to offer at checkout."
        >
          <div className="sm:col-span-2 grid gap-3">
            <Toggle
              label="Cash on Delivery"
              description="Allow customers to pay when their order arrives."
              checked={settings.enableCashOnDelivery}
              onChange={(value) =>
                updateSetting("enableCashOnDelivery", value)
              }
            />

            <Toggle
              label="Paystack"
              description="Enable the Paystack option in your planned checkout configuration."
              checked={settings.enablePaystack}
              onChange={(value) =>
                updateSetting("enablePaystack", value)
              }
            />
          </div>

         
        </SettingsCard>

        {/* Orders and inventory */}
        <SettingsCard
          icon={ShoppingBag}
          title="Orders and inventory"
          description="Configure order number prefixes and low-stock warning levels."
        >
          <Field
            label="Order number prefix"
            hint="Example: UNC-1001"
          >
            <input
              className={inputClass}
              value={settings.orderPrefix}
              onChange={(e) =>
                updateSetting("orderPrefix", e.target.value.toUpperCase())
              }
              maxLength={10}
              required
            />
          </Field>

          <Field
            label="Low-stock threshold"
            hint="Show a warning when product stock reaches this number or below."
          >
            <input
              type="number"
              min="0"
              step="1"
              className={inputClass}
              value={settings.lowStockThreshold}
              onChange={(e) =>
                updateSetting("lowStockThreshold", e.target.value)
              }
              required
            />
          </Field>

          <Field label="Tax rate (%)">
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              className={inputClass}
              value={settings.taxRate}
              onChange={(e) => updateSetting("taxRate", e.target.value)}
              disabled={!settings.enableTax}
            />
          </Field>

          <div className="flex items-center">
            <Toggle
              label="Enable tax"
              description="Save a tax-rate preference for a future checkout integration."
              checked={settings.enableTax}
              onChange={(value) => updateSetting("enableTax", value)}
            />
          </div>
        </SettingsCard>

        {/* Bottom save section */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Ready to save your changes?
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Your settings are stored in Appwrite.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
