"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { formatCurrencyPrice, formatINR } from "@/lib/currency";
import type { Product } from "@/types/product";
import {
  REQUEST_STATUSES,
  type AdminCustomPaintingRequest,
  type AdminOrder,
  type RequestStatus,
} from "@/types/customization";

type AdminTab = "catalog" | "orders" | "custom-requests";

const CATEGORIES: Product["category"][] = [
  "nature",
  "landscape",
  "abstract",
  "floral",
  "modern",
];

const ADMIN_TOKEN_STORAGE_KEY = "artz_admin_token";

export default function AdminProductsPanel() {
  const [activeTab, setActiveTab] = useState<AdminTab>("catalog");
  const [adminToken, setAdminToken] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Orders & Customizations state
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");

  // Custom Painting Requests state
  const [customRequests, setCustomRequests] = useState<
    AdminCustomPaintingRequest[]
  >([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestsError, setRequestsError] = useState("");
  const [updatingStatusKey, setUpdatingStatusKey] = useState<string | null>(
    null
  );

  // Form state (shared for Add & Edit)
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Product["category"]>("nature");
  const [price, setPrice] = useState("");
  const [alt, setAlt] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formError, setFormError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
        if (saved) setAdminToken(saved);
      } catch {
        // ignore storage errors
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleTokenChange = (value: string) => {
    setAdminToken(value);
    try {
      if (value.trim()) {
        sessionStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, value.trim());
      } else {
        sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  };

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      const data = (await res.json().catch(() => ({}))) as {
        products?: Product[];
        error?: string;
      };
      if (!res.ok) {
        setLoadError(data.error || "Failed to load products.");
        return;
      }
      setProducts(data.products ?? []);
    } catch {
      setLoadError("Network error while loading products.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchProducts();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const fetchAdminOrders = useCallback(async (tokenOverride?: string) => {
    const token = (tokenOverride ?? adminToken).trim();
    if (!token) {
      setOrders([]);
      setOrdersError("Enter ADMIN_TOKEN above to view orders and customizations.");
      return;
    }

    setOrdersLoading(true);
    setOrdersError("");
    try {
      const res = await fetch("/api/admin/orders", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = (await res.json().catch(() => ({}))) as {
        orders?: AdminOrder[];
        error?: string;
      };
      if (!res.ok) {
        setOrdersError(data.error || "Failed to load orders.");
        return;
      }
      setOrders(data.orders ?? []);
    } catch {
      setOrdersError("Network error while loading orders.");
    } finally {
      setOrdersLoading(false);
    }
  }, [adminToken]);

  const fetchCustomRequests = useCallback(async (tokenOverride?: string) => {
    const token = (tokenOverride ?? adminToken).trim();
    if (!token) {
      setCustomRequests([]);
      setRequestsError(
        "Enter ADMIN_TOKEN above to view custom painting requests."
      );
      return;
    }

    setRequestsLoading(true);
    setRequestsError("");
    try {
      const res = await fetch("/api/admin/custom-paintings", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = (await res.json().catch(() => ({}))) as {
        requests?: AdminCustomPaintingRequest[];
        error?: string;
      };
      if (!res.ok) {
        setRequestsError(
          data.error || "Failed to load custom painting requests."
        );
        return;
      }
      setCustomRequests(data.requests ?? []);
    } catch {
      setRequestsError("Network error while loading custom painting requests.");
    } finally {
      setRequestsLoading(false);
    }
  }, [adminToken]);

  const handleStatusUpdate = async (
    kind: "customization" | "custom-painting",
    id: number,
    nextStatus: RequestStatus
  ) => {
    const token = adminToken.trim();
    if (!token) return;

    const key = `${kind}-${id}`;
    setUpdatingStatusKey(key);
    try {
      const url =
        kind === "customization"
          ? `/api/admin/customizations/${id}`
          : `/api/admin/custom-paintings/${id}`;

      const res = await fetch(url, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        if (kind === "customization") {
          setOrdersError(data.error || "Failed to update customization status.");
        } else {
          setRequestsError(data.error || "Failed to update request status.");
        }
        return;
      }

      if (kind === "customization") {
        setOrders((prev) =>
          prev.map((order) => ({
            ...order,
            customizations: order.customizations.map((c) =>
              c.id === id ? { ...c, status: nextStatus } : c
            ),
          }))
        );
      } else {
        setCustomRequests((prev) =>
          prev.map((req) =>
            req.id === id ? { ...req, status: nextStatus } : req
          )
        );
      }
    } finally {
      setUpdatingStatusKey(null);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory("nature");
    setPrice("");
    setAlt("");
    setDimensions("");
    setDescription("");
    setImageFile(null);
    setFormError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const startEdit = (product: Product) => {
    setEditingId(product.id);
    setTitle(product.title);
    setCategory(product.category);
    setPrice(String(product.price));
    setAlt(product.alt || "");
    setDimensions(product.dimensions || "");
    setDescription(product.description || "");
    setImageFile(null);
    setFormError("");
    setStatusMessage("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setStatusMessage("");

    const token = adminToken.trim();
    if (!token) {
      setFormError("Please enter your ADMIN_TOKEN before saving changes.");
      return;
    }

    if (!title.trim()) {
      setFormError("Title is required.");
      return;
    }

    const parsedPrice = Number(price.trim());
    if (!Number.isInteger(parsedPrice) || parsedPrice <= 0) {
      setFormError("Price must be a positive whole number in INR.");
      return;
    }

    if (editingId === null && !imageFile) {
      setFormError("Please choose an image file (JPG, PNG, or WebP, max 5 MB).");
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("category", category);
      formData.append("price", String(parsedPrice));
      formData.append("alt", alt.trim() || title.trim());
      formData.append("dimensions", dimensions.trim());
      formData.append("description", description.trim());
      if (imageFile) {
        formData.append("image", imageFile);
      }

      const url =
        editingId === null
          ? "/api/products"
          : `/api/products/${editingId}`;
      const method = editingId === null ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = (await res.json().catch(() => ({}))) as {
        product?: Product;
        error?: string;
      };

      if (!res.ok) {
        setFormError(data.error || "Unable to save product.");
        return;
      }

      const savedTitle = data.product?.title || title.trim();
      setStatusMessage(
        editingId === null
          ? `Added "${savedTitle}" to catalog.`
          : `Updated "${savedTitle}".`
      );
      resetForm();
      await fetchProducts();
    } catch {
      setFormError("Network error while saving product.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (product: Product) => {
    setFormError("");
    setStatusMessage("");

    const token = adminToken.trim();
    if (!token) {
      setFormError("Please enter your ADMIN_TOKEN before deleting products.");
      return;
    }

    if (!window.confirm(`Delete "${product.title}"? This also removes its Cloudinary image.`)) {
      return;
    }

    setDeletingId(product.id);
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFormError(data.error || "Unable to delete product.");
        return;
      }

      if (editingId === product.id) {
        resetForm();
      }
      setStatusMessage(`Deleted "${product.title}".`);
      await fetchProducts();
    } catch {
      setFormError("Network error while deleting product.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section style={{ padding: "8rem 0 5rem" }}>
      <div className="container">
        <div style={{ marginBottom: "2.5rem" }}>
          <span className="eyebrow">— Atelier Catalog Admin</span>
          <h1 className="display" style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}>
            Manage <em>Paintings.</em>
          </h1>
          <p style={{ color: "var(--ink-dim)", marginTop: "0.75rem", maxWidth: "60ch" }}>
            Add, edit, or remove paintings stored in Neon PostgreSQL with images hosted on Cloudinary.
          </p>
        </div>

        {/* Admin Token Bar */}
        <div
          style={{
            marginBottom: "1.5rem",
            padding: "1.25rem 1.5rem",
            border: "1px solid var(--line)",
            borderRadius: "4px",
            background: "rgba(15, 20, 32, 0.75)",
            display: "flex",
            flexWrap: "wrap",
            gap: "1rem",
            alignItems: "flex-end",
            justifyContent: "space-between",
          }}
        >
          <div className="fld" style={{ maxWidth: "480px", flex: "1 1 280px" }}>
            <label htmlFor="adminToken">Admin Token (Bearer)</label>
            <input
              id="adminToken"
              type="password"
              placeholder="Paste ADMIN_TOKEN from environment"
              value={adminToken}
              onChange={(e) => handleTokenChange(e.target.value)}
              data-cursor="link"
            />
          </div>
          <div className="pill-group" role="tablist" aria-label="Admin sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "catalog"}
              className={`pill ${activeTab === "catalog" ? "is-active" : ""}`}
              onClick={() => setActiveTab("catalog")}
              data-cursor="link"
            >
              Catalog ({products.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "orders"}
              className={`pill ${activeTab === "orders" ? "is-active" : ""}`}
              onClick={() => {
                setActiveTab("orders");
                void fetchAdminOrders();
              }}
              data-cursor="link"
            >
              Orders &amp; Customizations
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "custom-requests"}
              className={`pill ${
                activeTab === "custom-requests" ? "is-active" : ""
              }`}
              onClick={() => {
                setActiveTab("custom-requests");
                void fetchCustomRequests();
              }}
              data-cursor="link"
            >
              Custom Painting Requests
            </button>
          </div>
        </div>

        {activeTab === "orders" && (
          <div className="checkout-summary-card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1rem",
                marginBottom: "1.25rem",
              }}
            >
              <h3 style={{ margin: 0 }}>
                Orders &amp; Painting Customizations ({orders.length})
              </h3>
              <button
                type="button"
                className="btn-ghost"
                style={{ padding: "0.55rem 1rem" }}
                onClick={() => void fetchAdminOrders()}
                disabled={ordersLoading}
                data-cursor="link"
              >
                <span>{ordersLoading ? "Refreshing..." : "Refresh"}</span>
              </button>
            </div>

            {ordersError && (
              <div className="auth-alert" role="alert">
                {ordersError}
              </div>
            )}

            {ordersLoading ? (
              <p style={{ color: "var(--ink-dim)" }}>Loading orders...</p>
            ) : orders.length === 0 ? (
              <p style={{ color: "var(--ink-dim)" }}>No orders found yet.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                {orders.map((order) => (
                  <article
                    key={order.id}
                    style={{
                      padding: "1.25rem",
                      border: "1px solid var(--line-soft)",
                      borderRadius: "4px",
                      background: "rgba(10, 14, 26, 0.55)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: "0.75rem",
                        borderBottom: "1px solid var(--line-soft)",
                        paddingBottom: "0.75rem",
                        marginBottom: "0.85rem",
                      }}
                    >
                      <div>
                        <strong style={{ color: "var(--gold)", letterSpacing: "0.08em" }}>
                          {order.orderRef}
                        </strong>
                        <span style={{ color: "var(--ink-mute)", marginLeft: "0.75rem", fontSize: "0.8rem" }}>
                          {new Date(order.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <div style={{ color: "var(--gold-light)", fontWeight: 600 }}>
                        {formatINR(order.totalAmountInr)}
                        {order.displayCurrency !== "INR" &&
                          order.convertedTotalAmount !== null && (
                            <span style={{ color: "var(--ink-dim)", fontWeight: 400, marginLeft: "0.5rem", fontSize: "0.85rem" }}>
                              ({formatCurrencyPrice(order.convertedTotalAmount, order.displayCurrency)})
                            </span>
                          )}
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.75rem", fontSize: "0.85rem", color: "var(--ink-dim)", marginBottom: "0.85rem" }}>
                      <div>
                        <strong style={{ color: "var(--ink)" }}>Account User:</strong>{" "}
                        {order.userName} ({order.userEmail}) [ID #{order.userId}]
                      </div>
                      <div>
                        <strong style={{ color: "var(--ink)" }}>Delivery:</strong>{" "}
                        {order.fullName} · {order.mobile} · {order.address}, PIN {order.pincode}
                      </div>
                    </div>

                    <div style={{ fontSize: "0.85rem", color: "var(--ink)" }}>
                      <strong>Items:</strong>{" "}
                      {order.items
                        .map((item) => `${item.title} (×${item.quantity})`)
                        .join(", ")}
                    </div>

                    {order.customizations.length > 0 && (
                      <div
                        style={{
                          marginTop: "0.9rem",
                          paddingTop: "0.85rem",
                          borderTop: "1px solid var(--line-soft)",
                          display: "flex",
                          flexDirection: "column",
                          gap: "0.65rem",
                        }}
                      >
                        <span style={{ fontSize: "0.7rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--gold)" }}>
                          Painting Customization Instructions
                        </span>
                        {order.customizations.map((cust) => (
                          <div
                            key={cust.id}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              flexWrap: "wrap",
                              gap: "0.75rem",
                              padding: "0.75rem",
                              border: "1px solid var(--line)",
                              borderRadius: "4px",
                              background: "rgba(212, 175, 106, 0.05)",
                            }}
                          >
                            <div style={{ flex: "1 1 260px" }}>
                              <strong style={{ color: "var(--ink)" }}>
                                {cust.productTitle} (#{cust.productId})
                              </strong>
                              <p style={{ color: "var(--ink-dim)", fontSize: "0.84rem", marginTop: "0.2rem" }}>
                                {cust.instructions}
                              </p>
                            </div>
                            <select
                              aria-label={`Status for ${cust.productTitle} customization`}
                              value={cust.status}
                              disabled={
                                updatingStatusKey === `customization-${cust.id}`
                              }
                              onChange={(e) =>
                                void handleStatusUpdate(
                                  "customization",
                                  cust.id,
                                  e.target.value as RequestStatus
                                )
                              }
                              className="admin-status-select"
                              data-cursor="link"
                            >
                              {REQUEST_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "custom-requests" && (
          <div className="checkout-summary-card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1rem",
                marginBottom: "1.25rem",
              }}
            >
              <h3 style={{ margin: 0 }}>
                Custom Painting Requests ({customRequests.length})
              </h3>
              <button
                type="button"
                className="btn-ghost"
                style={{ padding: "0.55rem 1rem" }}
                onClick={() => void fetchCustomRequests()}
                disabled={requestsLoading}
                data-cursor="link"
              >
                <span>{requestsLoading ? "Refreshing..." : "Refresh"}</span>
              </button>
            </div>

            {requestsError && (
              <div className="auth-alert" role="alert">
                {requestsError}
              </div>
            )}

            {requestsLoading ? (
              <p style={{ color: "var(--ink-dim)" }}>
                Loading custom painting requests...
              </p>
            ) : customRequests.length === 0 ? (
              <p style={{ color: "var(--ink-dim)" }}>
                No custom painting requests submitted yet.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                {customRequests.map((req) => (
                  <article
                    key={req.id}
                    style={{
                      padding: "1.25rem",
                      border: "1px solid var(--line-soft)",
                      borderRadius: "4px",
                      background: "rgba(10, 14, 26, 0.55)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "0.75rem",
                        borderBottom: "1px solid var(--line-soft)",
                        paddingBottom: "0.75rem",
                        marginBottom: "0.85rem",
                      }}
                    >
                      <div>
                        <strong style={{ color: "var(--gold)", letterSpacing: "0.08em" }}>
                          {req.requestRef}
                        </strong>
                        <span style={{ color: "var(--ink)", marginLeft: "0.75rem", fontFamily: "var(--f-display)", fontSize: "1.1rem" }}>
                          {req.title}
                        </span>
                        <span style={{ color: "var(--ink-mute)", marginLeft: "0.75rem", fontSize: "0.78rem" }}>
                          {new Date(req.createdAt).toLocaleString()}
                        </span>
                      </div>

                      <select
                        aria-label={`Status for ${req.title}`}
                        value={req.status}
                        disabled={
                          updatingStatusKey === `custom-painting-${req.id}`
                        }
                        onChange={(e) =>
                          void handleStatusUpdate(
                            "custom-painting",
                            req.id,
                            e.target.value as RequestStatus
                          )
                        }
                        className="admin-status-select"
                        data-cursor="link"
                      >
                        {REQUEST_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        gap: "1.25rem",
                        flexWrap: "wrap",
                        alignItems: "flex-start",
                      }}
                    >
                      {req.referenceImageUrl && (
                        <a
                          href={req.referenceImageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="link"
                          title="View full reference image"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={req.referenceImageUrl}
                            alt={`Reference for ${req.title}`}
                            width={96}
                            height={96}
                            style={{
                              width: "96px",
                              height: "96px",
                              objectFit: "cover",
                              borderRadius: "4px",
                              border: "1px solid var(--line)",
                            }}
                          />
                        </a>
                      )}

                      <div style={{ flex: "1 1 280px", fontSize: "0.86rem", color: "var(--ink-dim)", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                        <div>
                          <strong style={{ color: "var(--ink)" }}>Customer:</strong>{" "}
                          {req.customerName} ({req.customerEmail}) · Account: {req.accountName} (#{req.userId})
                        </div>
                        <div>
                          <strong style={{ color: "var(--ink)" }}>Specs:</strong>{" "}
                          {req.style} · {req.dimensions}
                          {req.medium ? ` · Medium: ${req.medium}` : ""}
                          {req.budget ? ` · Budget: ${req.budget}` : ""}
                        </div>
                        <p style={{ color: "var(--ink)", lineHeight: 1.55, marginTop: "0.25rem" }}>
                          {req.description}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "catalog" && (
        <div className="checkout-grid">
          {/* LEFT: ADD / EDIT FORM */}
          <div className="checkout-formwrap">
            <h2>{editingId === null ? "Add Product" : `Edit Product #${editingId}`}</h2>
            <p className="checkout-formwrap__sub">
              {editingId === null
                ? "Upload an artwork image (JPG, PNG, WebP up to 5 MB) and set its INR price."
                : "Update details below. Leave image empty to keep the current Cloudinary image."}
            </p>

            {formError && (
              <div className="auth-alert" role="alert">
                {formError}
              </div>
            )}

            {statusMessage && (
              <div
                className="cform__ok is-shown"
                role="status"
                style={{ marginBottom: "1.25rem" }}
              >
                {statusMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="cform" noValidate>
              <div className="fld">
                <label htmlFor="prodTitle">Title</label>
                <input
                  id="prodTitle"
                  type="text"
                  placeholder="e.g. Whispering Woods"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  data-cursor="link"
                />
              </div>

              <div className="fld">
                <label htmlFor="prodCategory">Category</label>
                <select
                  id="prodCategory"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Product["category"])}
                  data-cursor="link"
                  style={{
                    padding: "1rem 0",
                    borderBottom: "1px solid var(--line-soft)",
                    background: "var(--bg-2)",
                    color: "var(--ink)",
                    fontFamily: "var(--f-display)",
                    fontSize: "1.05rem",
                  }}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="fld">
                <label htmlFor="prodPrice">Price (INR)</label>
                <input
                  id="prodPrice"
                  type="number"
                  min={1}
                  step={1}
                  placeholder="e.g. 6000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                  data-cursor="link"
                />
              </div>

              <div className="fld">
                <label htmlFor="prodDimensions">Dimensions</label>
                <input
                  id="prodDimensions"
                  type="text"
                  maxLength={120}
                  placeholder="e.g. 24 × 36 inches (Stretched Canvas)"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  data-cursor="link"
                />
              </div>

              <div className="fld">
                <label htmlFor="prodDescription">Product Description</label>
                <textarea
                  id="prodDescription"
                  rows={3}
                  maxLength={2000}
                  placeholder="Describe the medium, palette, texture, and inspiration..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  data-cursor="link"
                />
              </div>

              <div className="fld">
                <label htmlFor="prodAlt">Alt Text</label>
                <input
                  id="prodAlt"
                  type="text"
                  placeholder="Descriptive image alt text (optional)"
                  value={alt}
                  onChange={(e) => setAlt(e.target.value)}
                  data-cursor="link"
                />
              </div>

              <div className="fld">
                <label htmlFor="prodImage">
                  Image File {editingId !== null ? "(Optional on Edit)" : ""}
                </label>
                <input
                  ref={fileInputRef}
                  id="prodImage"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                  data-cursor="link"
                />
              </div>

              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                <button
                  type="submit"
                  className="btn-gold"
                  disabled={isSubmitting}
                  data-cursor="link"
                >
                  <span>
                    {isSubmitting
                      ? "Saving..."
                      : editingId === null
                      ? "Add Product"
                      : "Save Changes"}
                  </span>
                </button>

                {editingId !== null && (
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={resetForm}
                    disabled={isSubmitting}
                    data-cursor="link"
                  >
                    <span>Cancel Edit</span>
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* RIGHT: PRODUCT LIST TABLE */}
          <div className="checkout-summary-card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1rem",
                marginBottom: "1.25rem",
              }}
            >
              <h3 style={{ margin: 0 }}>Products ({products.length})</h3>
              <button
                type="button"
                className="btn-ghost"
                style={{ padding: "0.55rem 1rem" }}
                onClick={fetchProducts}
                disabled={isLoading}
                data-cursor="link"
              >
                <span>{isLoading ? "Refreshing..." : "Refresh"}</span>
              </button>
            </div>

            {loadError && (
              <div className="auth-alert" role="alert">
                {loadError}
              </div>
            )}

            {isLoading ? (
              <p style={{ color: "var(--ink-dim)" }}>Loading products...</p>
            ) : products.length === 0 ? (
              <p style={{ color: "var(--ink-dim)" }}>
                No products in the database yet. Use the form to add your first painting.
              </p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: "0.9rem",
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        borderBottom: "1px solid var(--line)",
                        textAlign: "left",
                        fontSize: "0.68rem",
                        letterSpacing: "0.18em",
                        textTransform: "uppercase",
                        color: "var(--gold)",
                      }}
                    >
                      <th style={{ padding: "0.75rem 0.5rem" }}>Image</th>
                      <th style={{ padding: "0.75rem 0.5rem" }}>Title</th>
                      <th style={{ padding: "0.75rem 0.5rem" }}>Category</th>
                      <th style={{ padding: "0.75rem 0.5rem" }}>Price</th>
                      <th style={{ padding: "0.75rem 0.5rem" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr
                        key={p.id}
                        style={{ borderBottom: "1px solid var(--line-soft)" }}
                      >
                        <td style={{ padding: "0.75rem 0.5rem" }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.image}
                            alt={p.alt}
                            width={52}
                            height={52}
                            style={{
                              width: "52px",
                              height: "52px",
                              objectFit: "cover",
                              borderRadius: "3px",
                              border: "1px solid var(--line-soft)",
                            }}
                          />
                        </td>
                        <td
                          style={{
                            padding: "0.75rem 0.5rem",
                            fontFamily: "var(--f-display)",
                            color: "var(--ink)",
                          }}
                        >
                          <div>{p.title}</div>
                          {p.dimensions && (
                            <div
                              style={{
                                fontFamily: "var(--f-sans)",
                                fontSize: "0.72rem",
                                color: "var(--gold)",
                                marginTop: "0.2rem",
                              }}
                            >
                              {p.dimensions}
                            </div>
                          )}
                          {p.description && (
                            <div
                              style={{
                                fontFamily: "var(--f-sans)",
                                fontSize: "0.74rem",
                                color: "var(--ink-mute)",
                                marginTop: "0.2rem",
                                maxWidth: "220px",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                              title={p.description}
                            >
                              {p.description}
                            </div>
                          )}
                        </td>
                        <td
                          style={{
                            padding: "0.75rem 0.5rem",
                            textTransform: "capitalize",
                            color: "var(--ink-dim)",
                          }}
                        >
                          {p.category}
                        </td>
                        <td
                          style={{
                            padding: "0.75rem 0.5rem",
                            color: "var(--gold-light)",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatINR(p.price)}
                        </td>
                        <td style={{ padding: "0.75rem 0.5rem" }}>
                          <div style={{ display: "flex", gap: "0.5rem" }}>
                            <button
                              type="button"
                              className="btn-cart"
                              onClick={() => startEdit(p)}
                              data-cursor="link"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn-cart"
                              style={{ borderColor: "rgba(228, 98, 107, 0.45)", color: "#f4b2b6" }}
                              onClick={() => handleDelete(p)}
                              disabled={deletingId === p.id}
                              data-cursor="link"
                            >
                              {deletingId === p.id ? "..." : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        )}
      </div>
    </section>
  );
}
