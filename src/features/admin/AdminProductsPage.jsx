import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Package,
  X,
  ImagePlus,
  AlertTriangle,
  CheckCircle2,
  Boxes,
  Percent,
  Tag,
} from "lucide-react";
import productsData from "@/data/products";
import { useDropzone } from "react-dropzone";
import { useAppwriteAction } from "@/hooks/use-appwrte";
import { addProduct, deleteProduct, getCategories, getProducts, updateProduct } from "@/lib/actions";
import { toast } from "sonner";
import { tabsListVariants } from "@/components/ui/tabs";

const initialProducts = Array.isArray(productsData) ? productsData : [];

const emptyForm = {
  name: "",
  price: "",
  oldPrice: "",
  discountPercent: "0",
  category: "electronics",
  stock: "",
  image: "",
  description: "",
  badge: "",
};

const categoriess = [
  { value: "electronics", label: "Electronics" },
  { value: "fashion", label: "Fashion" },
  { value: "home-living", label: "Home & Living" },
  { value: "beauty", label: "Beauty" },
  { value: "groceries", label: "Groceries" },
  { value: "sports", label: "Sports" },
  { value: "toys-games", label: "Toys & Games" },
  { value: "books-stationery", label: "Books & Stationery" },
];

function formatPrice(value) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

function createSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getDiscountPercent(product) {
  const discount = Number(product.discountPercent) || 0;
  return Math.min(99.99, Math.max(0, discount));
}

function getOriginalPrice(product) {
  if (product.originalPrice != null && product.originalPrice !== "") {
    return Number(product.originalPrice) || 0;
  }

  if (
    Number(product.discountPercent) > 0 &&
    product.oldPrice != null &&
    Number(product.oldPrice) > Number(product.price)
  ) {
    return Number(product.oldPrice);
  }

  return Number(product.price) || 0;
}

function getSellingPrice(product) {
  const originalPrice = getOriginalPrice(product);
  const discountPercent = getDiscountPercent(product);

  return Math.round(
    originalPrice * (1 - discountPercent / 100) * 100
  ) / 100;
}

function StockBadge({ stock }) {
  if (Number(stock) <= 0) {
    return (
      <span className="inline-flex rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">
        Out of stock
      </span>
    );
  }

  if (Number(stock) <= 5) {
    return (
      <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
        Low stock
      </span>
    );
  }

  return (
    <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
      In stock
    </span>
  );
}

function ProductForm({ product, onSave, onClose }) {
  const { loading, error: awError, result: categories, retry } = useAppwriteAction(getCategories);
  const [form, setForm] = useState(() => {
    if (!product) return { ...emptyForm };

    return {
      name: product.name ?? "",
      price: String(getOriginalPrice(product)),
      oldPrice: String(product.oldPrice ?? ""),
      discountPercent: String(getDiscountPercent(product)),
      category:
       product.categoryId?.$id ||
       product.categoryId ||
       product.category ||
       "",
      stock: String(product.stock ?? ""),
      image: product.thumbnail ?? product.image ?? "",
      description: product.description ?? "",
      badge: product.badge ?? "",
    };
  });

  const [previewImage, setPreviewImage] = useState(product?.thumbnail || product?.image || null);

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setPreviewImage(reader.result);
      
      setForm((current) => ({ ...current, imagefile: file }));
      reader.readAsDataURL(file);
    }
  }, []);

  const {getRootProps, getInputProps, isDragActive} = useDropzone({onDrop, accept: {'image/*': []}, maxFiles: 1, maxSize: 2 * 1024 * 1024}); // 2MB limit

  const [error, setError] = useState("");

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();

    const originalPrice = Number(form.price);
    const discountPercent = Number(form.discountPercent);
    const stock = Number(form.stock);
    if (!form.name.trim()) {
      setError("Please enter a product name.");
      return;
    }

    if (
      form.price === "" ||
      !Number.isFinite(originalPrice) ||
      originalPrice < 0
    ) {
      setError("Please enter a valid product price.");
      return;
    }

    if (
      form.discountPercent === "" ||
      !Number.isFinite(discountPercent) ||
      discountPercent < 0 ||
      discountPercent > 99.99
    ) {
      setError("Discount must be between 0% and 99.99%.");
      return;
    }
    
    if (
      form.stock === "" ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setError("Please enter a valid whole-number stock quantity.");
      return;
    }

    const discountedPrice = Math.round(
  originalPrice * (1 - discountPercent / 100)
);
    const updatedProduct = {
      ...(product ?? {}),
      id: product?.id ?? `product-${Date.now()}`,
      name: form.name.trim(),
      slug: product?.slug || createSlug(form.name),
      originalPrice,
      price: discountedPrice,
      oldPrice: discountPercent > 0 ? originalPrice : null,
      discountPercent,
      category: form.category,
      imagefile: form.imagefile,
      stock,
      image: form.image.trim(),
      description: form.description.trim(),
      badge: form.badge.trim(),
      rating: product?.rating ?? 0,
      reviews: product?.reviews ?? 0,
    };

    onSave(updatedProduct);
  }

  const fieldClass =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const previewOriginalPrice = Number(form.price) || 0;
  const previewDiscount = Number(form.discountPercent) || 0;
  const previewSellingPrice =
    Math.round(
      previewOriginalPrice * (1 - previewDiscount / 100) * 100
    ) / 100;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-4">
      <div className="max-h-[88dvh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-t-2xl bg-white shadow-2xl sm:max-h-[92vh] sm:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-4 py-3.5 sm:px-6 sm:py-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {product ? "Edit product" : "Add new product"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Manage product details, pricing and discounts.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-4 sm:space-y-6 sm:p-6">
          {error && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-slate-700">
              Product name *
            </label>
            <input
              name="name"
              value={form.name}
              onChange={updateField}
              placeholder="e.g. Wireless headphones"
              className={fieldClass}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-slate-700">
                Original price (₦) *
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                name="price"
                value={form.price}
                onChange={updateField}
                placeholder="25000"
                className={fieldClass}
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">
                Discount percentage (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="99.99"
                  step="0.01"
                  name="discountPercent"
                  value={form.discountPercent}
                  onChange={updateField}
                  placeholder="e.g. 20"
                  className={`${fieldClass} pr-10`}
                  required
                />
                <Percent
                  size={17}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-500">
                Enter 0 to remove the discount.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-blue-900">
              <Tag size={17} />
              Price preview
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              {previewDiscount > 0 && (
                <span className="text-sm text-slate-500 line-through">
                  {formatPrice(previewOriginalPrice)}
                </span>
              )}

              <span className="text-xl font-bold text-blue-700">
                {formatPrice(previewSellingPrice)}
              </span>

              {previewDiscount > 0 &&
                previewDiscount < 100 && (
                  <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700">
                    {previewDiscount}% OFF
                  </span>
                )}
            </div>

            {previewDiscount > 0 && (
              <p className="mt-2 text-xs text-blue-800">
                Customer saves{" "}
                {formatPrice(previewOriginalPrice - previewSellingPrice)}.
              </p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">
              Previous price (optional)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              name="oldPrice"
              value={form.oldPrice}
              onChange={updateField}
              placeholder="Optional reference price"
              className={fieldClass}
            />
            <p className="mt-1.5 text-xs text-slate-500">
              The discount uses the original price above. This field is kept
              for compatibility with your existing products.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium text-slate-700">
                Category * {loading && <span className="text-xs text-slate-400">Loading...</span>}
              </label>
             <select
  name="category"
  value={form.category}
  onChange={updateField}
  className={fieldClass}
  disabled={loading || !categories?.length}
  required
>
  <option value="">Select a category</option>

  {categories?.map((category) => (
    <option key={category.$id} value={category.$id}>
      {category.name}
    </option>
  ))}
</select>

{awError && (
  <p className="mt-1 text-xs text-red-600">
    Failed to load categories. Please try again.
    <button type="button" onClick={retry} className="ml-1 underline">
      Retry
    </button>
  </p>
)}
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">
                Stock quantity *
              </label>
              <input
                type="number"
                min="0"
                step="1"
                name="stock"
                value={form.stock}
                onChange={updateField}
                placeholder="20"
                className={fieldClass}
                required
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">
              Product image
            </label>
            <div {...getRootProps()} className="relative flex min-h-36 items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center text-sm text-slate-500 transition hover:border-blue-500 hover:bg-blue-50">
              <input {...getInputProps()} />
              {isDragActive ? (
                <p className="text-sm text-slate-500">Drop the image here...</p>
              ) : (
                <p className={`text-sm text-slate-500 ${previewImage ? "hidden" : ""}`}>
                  Drag 'n' drop an image here, or click to select one
                </p>
              )}

              {previewImage && (
                <div className="flex h-36 w-full items-center justify-center overflow-hidden rounded-xl bg-white">
                  <img
                    src={previewImage}
                    alt="Product preview"
                    className="h-full w-full object-contain"
                  />
                </div>
              )}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-700">
              Product badge
            </label>
            <input
              name="badge"
              value={form.badge}
              onChange={updateField}
              placeholder="e.g. Best Seller, New"
              className={fieldClass}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={updateField}
              placeholder="Describe the product..."
              rows={4}
              className={fieldClass}
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:w-auto"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#155EEF] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 sm:w-auto"
            >
              {product ? "Save changes" : "Add product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminProductsPage() {
  
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [editingProduct, setEditingProduct] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [notice, setNotice] = useState("");
  // fetch all products from the database use useAppwriteAction hook and set the products state with the result

  const { loading, error, result: Products, retry } = useAppwriteAction(getProducts);
  const products = Array.isArray(Products) ? Products : [];
  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch = [
        product.name,
        product.category,
        product.badge,
        product.slug,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch);

      const matchesCategory =
        categoryFilter === "all" || product.category === categoryFilter;

      const stock = Number(product.stock) || 0;

      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "available" && stock > 5) ||
        (stockFilter === "low" && stock > 0 && stock <= 5) ||
        (stockFilter === "out" && stock <= 0);

      return matchesSearch && matchesCategory && matchesStock;
    });
  }, [products, search, categoryFilter, stockFilter]);

  const totalStock = products.reduce(
    (total, product) => total + (Number(product.stock) || 0),
    0
  );

  const discountedProducts = products.filter(
    (product) => getDiscountPercent(product) > 0
  ).length;

  async function saveProduct(product) {
  try {
    if (editingProduct) {
      await updateProduct(editingProduct.$id, {
        name: product.name,
        slug: product.slug,
        price: product.price,
        originalPrice: product.originalPrice,
        oldPrice: product.oldPrice,
        discountPercent: product.discountPercent,
        category: product.category,
        stock: product.stock,
        thumbnail: product.thumbnail || product.image,
        imagefile: product.imagefile,
        description: product.description,
        badge: product.badge,
      });

      toast.success("Product updated successfully!");
      setNotice("Product updated successfully.");
    } else {
      await addProduct(product);

      toast.success("Product added successfully!");
      setNotice("Product added successfully.");
    }

    // Reload the normalized product data, including category names
    const refreshedProducts = await getProducts();
    // The useAppwriteAction hook manages the product result.
await retry();

    setFormOpen(false);
    setEditingProduct(null);
  } catch (error) {
    console.error("Error saving product:", error);
    toast.error(error.message || "Failed to save product.");
  }
}

  

async function handleDeleteProduct(product) {
  const confirmed = window.confirm(
    `Are you sure you want to permanently delete "${product.name}"?`
  );

  if (!confirmed) return;

  try {
    await deleteProduct(product);

    toast.success("Product deleted successfully!");
    setNotice("Product deleted successfully.");

    // Refresh products from Appwrite
    await retry();
  } catch (error) {
    console.error("Unable to delete product:", error);
    toast.error(error.message || "Unable to delete product.");
  }
}



  function openEdit(product) {
    setEditingProduct(product);
    setFormOpen(true);
  }

  function openAdd() {
    setEditingProduct(null);
    setFormOpen(true);
  }
   
  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">
            Manage your store inventory and discounts
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Products
          </h1>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#155EEF] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 sm:w-auto"
        >
          <Plus size={18} />
          Add product
        </button>
      </div>

      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span className="flex items-center gap-2">
            <CheckCircle2 size={18} />
            {notice}
          </span>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:gap-4">
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">Total products</span>
            <Package className="text-blue-600" size={21} />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {products.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Products in this list
          </p>
        </div>
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">Total stock</span>
            <Boxes className="text-indigo-600" size={21} />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {totalStock.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Units across products
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">
              Low or out of stock
            </span>
            <AlertTriangle className="text-amber-600" size={21} />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {
              products.filter((product) => Number(product.stock) <= 5)
                .length
            }
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Products needing attention
          </p>
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-500">Discounted products</span>
            <Percent className="text-rose-600" size={21} />
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {discountedProducts}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Products with an active discount
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={stockFilter}
            onChange={(event) => setStockFilter(event.target.value)}
            aria-label="Filter by stock status"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white lg:w-48"
          >
            <option value="all">All stock statuses</option>
            <option value="available">In stock</option>
            <option value="low">Low stock</option>
            <option value="out">Out of stock</option>
          </select>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-800">
              {filteredProducts.length}
            </span>{" "}
            of {products.length} products
          </p>

          {(search ||
            categoryFilter !== "all" ||
            stockFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategoryFilter("all");
                setStockFilter("all");
              }}
              className="text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              Clear filters
            </button>
          )}
        </div>
        
        {loading ? (
  <div className="py-16 text-center">
    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-[#155EEF]" />
    <p className="mt-4 text-sm font-medium text-slate-600">
      Loading products...
    </p>
  </div>
) : error ? (
  <div className="py-16 text-center">
    <AlertTriangle size={40} className="mx-auto text-red-400" />
    <h3 className="mt-4 font-semibold text-slate-800">
      Unable to load products
    </h3>
    <p className="mt-1 text-sm text-slate-500">
      Please check your connection and try again.
    </p>
    <button
      type="button"
      onClick={retry}
      className="mt-4 rounded-lg bg-[#155EEF] px-4 py-2 text-sm font-semibold text-white"
    >
      Try again
    </button>
  </div>
) : filteredProducts.length === 0 ? (
  <div className="py-16 text-center">
            <Package size={40} className="mx-auto text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-800">
              No products found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try another search or add a new product.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile product cards */}
            <div className="mt-4 space-y-3 md:hidden">
              {filteredProducts.map((product) => {
                const originalPrice = getOriginalPrice(product);
                const sellingPrice = getSellingPrice(product);
                const discountPercent = getDiscountPercent(product);

                return (
                  <article
                    key={product.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex gap-3">
                      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50">
                        {/* {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-full w-full object-contain"
                            loading="lazy"
                          />
                        ) : (
                          <Package className="text-slate-300" size={28} />
                        )} */}
                        {product.thumbnail ? (
                          <img
                            src={product.thumbnail}
                            alt={product.name}
                            className="h-full w-full object-contain"
                            loading="lazy"
                          />
                        ) : (
                          <Package className="text-slate-300" size={28} />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="line-clamp-2 text-[15px] font-semibold leading-5 text-slate-900">
                          {product.name}
                        </h3>
                        <p className="mt-1 text-xs capitalize text-slate-500">
                          {product.categoryName}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="text-[15px] font-bold text-[#155EEF]">
                            {formatPrice(sellingPrice)}
                          </span>
                          {discountPercent > 0 && (
                            <>
                              <span className="text-xs text-slate-400 line-through">
                                {formatPrice(originalPrice)}
                              </span>
                              <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-700">
                                {discountPercent}% OFF
                              </span>
                            </>
                          )}
                        </div>

                        <div className="mt-2">
                          <StockBadge stock={product.stock} />
                          <span className="ml-2 text-xs text-slate-500">
                            Qty: {Number(product.stock) || 0}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
                     <button
                       type="button"
                       onClick={() => openEdit(product)}
                       className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                     >
                       <Pencil size={16} /> Edit
                     </button>

                     <button
                       type="button"
                       onClick={() => handleDeleteProduct(product)}
                       className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-red-100 px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                     >
                       <Trash2 size={16} /> Delete
                     </button>
                   </div>
                  </article>
                );
              })}
            </div>

            {/* Desktop product table */}
            <div className="mt-4 hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px] text-left">
                <thead>
                  <tr className="border-y border-slate-100 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-3 py-4 font-semibold">Product</th>
                    <th className="px-3 py-4 font-semibold">Category</th>
                    <th className="px-3 py-4 font-semibold">Price</th>
                    <th className="px-3 py-4 font-semibold">Discount</th>
                    <th className="px-3 py-4 font-semibold">Stock</th>
                    <th className="px-3 py-4 font-semibold">Status</th>
                    <th className="px-3 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((product) => {
                    const originalPrice = getOriginalPrice(product);
                    const sellingPrice = getSellingPrice(product);
                    const discountPercent = getDiscountPercent(product);

                    return (
                      <tr
                        key={product.id}
                        className="hover:bg-slate-50/70"
                      >
                        <td className="px-3 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-50">
                              {product.thumbnail ? (
                                <img
                                  src={product.thumbnail}
                                  alt={product.name}
                                  className="h-full w-full object-contain"
                                  loading="lazy"
                                />
                              ) : (
                                <Package
                                  size={22}
                                  className="text-slate-300"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="max-w-56 truncate text-sm font-semibold text-slate-900">
                                {product.name}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                ID: {product.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-3 py-4 text-sm capitalize text-slate-600">
                          {product.categoryName}
                        </td>

                        <td className="px-3 py-4">
                          <p className="text-sm font-semibold text-slate-900">
                            {formatPrice(sellingPrice)}
                          </p>
                          {discountPercent > 0 && (
                            <p className="mt-1 text-xs text-slate-400 line-through">
                              {formatPrice(originalPrice)}
                            </p>
                          )}
                        </td>

                        <td className="px-3 py-4">
                          {discountPercent > 0 ? (
                            <span className="inline-flex rounded-full bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700">
                              {discountPercent}% OFF
                            </span>
                          ) : (
                            <span className="text-sm text-slate-400">
                              No discount
                            </span>
                          )}
                        </td>

                        <td className="px-3 py-4 text-sm text-slate-600">
                          {Number(product.stock) || 0}
                        </td>

                        <td className="px-3 py-4">
                          <StockBadge stock={product.stock} />
                        </td>

                        <td className="px-3 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEdit(product)}
                              title="Edit product"
                              aria-label={`Edit ${product.name}`}
                              className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Pencil size={17} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(product)}
                              title="Delete product"
                              aria-label={`Delete ${product.name}`}
                              className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {formOpen && (
        <ProductForm
          key={editingProduct?.id ?? "new-product"}
          product={editingProduct}
          onSave={saveProduct}
          onClose={() => {
            setFormOpen(false);
            setEditingProduct(null);
          }}
        />
      )}
    </div>
  );
}
