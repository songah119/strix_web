import React, { useEffect, useMemo, useState } from "react";
import { ClipboardList, Headphones, HelpCircle, Store, ShoppingBag, UserRound } from "lucide-react";

import { money, requestApi, shopperAccounts, userIdForLogin } from "./api";
import { AccountDashboard } from "./components/AccountDashboard";
import { AdminPortal } from "./components/AdminPortal";
import { CartCheckout } from "./components/CartCheckout";
import { HelpCenter } from "./components/HelpCenter";
import { LoginPage } from "./components/LoginPage";
import { MallHeader } from "./components/MallHeader";
import { OrdersSupport } from "./components/OrdersSupport";
import { PartnerDashboard } from "./components/PartnerDashboard";
import { ProductDetailModal } from "./components/ProductDetailModal";
import { ProductGrid } from "./components/ProductGrid";

const sections = [
  { id: "shop", label: "Shop", icon: ShoppingBag },
  { id: "checkout", label: "Checkout", icon: ClipboardList },
  { id: "orders", label: "Orders", icon: Headphones },
  { id: "account", label: "Account", icon: UserRound },
  { id: "help", label: "Help", icon: HelpCircle },
  { id: "partner", label: "Partner", icon: Store },
];

const fallbackProducts = [
  { id: "p1001", name: "Laptop Pro 16", price: 2490000, stock: 11 },
  { id: "p1002", name: "Smart Monitor 32", price: 790000, stock: 24 },
  { id: "p1003", name: "Wireless Keyboard", price: 129000, stock: 100 },
];

function buildCatalogMap(productCatalog = []) {
  return new Map([...fallbackProducts, ...productCatalog].map((product) => [product.id, product]));
}

function mapCartItemsFromApi(items, productCatalog = []) {
  const catalogMap = buildCatalogMap(productCatalog);
  return (items ?? []).map((item) => ({
    product: item.product ?? catalogMap.get(item.id) ?? fallbackProducts[0],
    qty: Number(item.qty ?? 1),
  }));
}

function mapSavedItemsFromApi(items, productCatalog = []) {
  const catalogMap = buildCatalogMap(productCatalog);
  return (items ?? []).map((item) => ({
    id: item.id,
    product: item.product ?? catalogMap.get(item.id) ?? fallbackProducts[0],
    savedAt: item.savedAt,
  }));
}

export default function App() {
  const [activeSection, setActiveSection] = useState("shop");
  const [identity, setIdentity] = useState(null);
  const [products, setProducts] = useState(fallbackProducts);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [cartsByUser, setCartsByUser] = useState({});
  const [savedItemsByUser, setSavedItemsByUser] = useState({});
  const [coupon, setCoupon] = useState("WELCOME10");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [apiCart, setApiCart] = useState(null);
  const [apiCartSummary, setApiCartSummary] = useState(null);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [comparedProducts, setComparedProducts] = useState([]);
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productDetail, setProductDetail] = useState(null);
  const [adminPortalOpen, setAdminPortalOpen] = useState(false);
  const [adminSession, setAdminSession] = useState(null);
  const [activity, setActivity] = useState({
    method: "GET",
    path: "/api/v1/system/health",
    status: null,
    message: "Ready",
    pending: false,
  });

  const authHeaders = useMemo(
    () => ({
      "X-User-Id": identity?.user || "anonymous",
      "X-User-Role": identity?.role || "ANONYMOUS",
    }),
    [identity],
  );

  const cartItems = identity ? cartsByUser[identity.user] ?? [] : [];
  const savedItems = identity ? savedItemsByUser[identity.user] ?? [] : [];

  const visibleProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) {
      return products;
    }
    return products.filter((product) => product.name.toLowerCase().includes(query));
  }, [products, searchTerm]);

  const visibleOrders = useMemo(() => {
    if (!identity) {
      return [];
    }
    const currentUserId = userIdForLogin(identity.user);
    return orders.filter((order) => order.userId === currentUserId);
  }, [identity, orders]);

  const totals = useMemo(() => {
    const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.qty, 0);
    const discountRate = appliedCoupon?.discount ?? 0;
    const discount = Math.round(subtotal * (discountRate / 100));
    const shipping = subtotal > 0 && subtotal < 1000000 ? 30000 : 0;
    return {
      subtotal,
      discount,
      shipping,
      total: Math.max(subtotal - discount + shipping, 0),
    };
  }, [appliedCoupon, cartItems]);

  function applyApiCartState(cartData, summaryData, productCatalog = products) {
    if (!identity) {
      return;
    }

    const nextCart = cartData ?? {
      cartId: `cart-${identity.user}`,
      items: [],
      savedForLater: [],
      currency: "KRW",
      appliedCoupon: null,
    };

    setApiCart(nextCart);
    setApiCartSummary(summaryData ?? null);
    setCartsByUser((current) => ({
      ...current,
      [identity.user]: mapCartItemsFromApi(nextCart.items, productCatalog),
    }));
    setSavedItemsByUser((current) => ({
      ...current,
      [identity.user]: mapSavedItemsFromApi(nextCart.savedForLater, productCatalog),
    }));
    setAppliedCoupon(nextCart.appliedCoupon ?? null);
  }

  async function loadApiCartSnapshot({ announce = false, productCatalog = products } = {}) {
    if (!identity) {
      return null;
    }

    try {
      const [cartResult, summaryResult] = await Promise.all([
        requestApi("/api/v1/cart", { headers: authHeaders }),
        requestApi("/api/v1/cart/summary", { headers: authHeaders }),
      ]);

      if (!cartResult.ok || !summaryResult.ok) {
        if (announce) {
          setActivity({
            method: "GET",
            path: "/api/v1/cart",
            status: cartResult.status ?? summaryResult.status,
            message: "API cart snapshot could not be refreshed.",
            pending: false,
          });
        }
        return null;
      }

      applyApiCartState(cartResult.data?.data, summaryResult.data?.data, productCatalog);

      if (announce) {
        setActivity({
          method: "GET",
          path: "/api/v1/cart",
          status: summaryResult.status,
          message: "API cart snapshot refreshed.",
          pending: false,
        });
      }

      return {
        cart: cartResult.data?.data,
        summary: summaryResult.data?.data,
      };
    } catch (error) {
      if (announce) {
        setActivity({
          method: "GET",
          path: "/api/v1/cart",
          status: "ERROR",
          message: error.message,
          pending: false,
        });
      }
      return null;
    }
  }

  async function callApi(path, options = {}) {
    setActivity({
      method: options.method ?? "GET",
      path,
      status: null,
      message: "Loading",
      pending: true,
    });

    try {
      const result = await requestApi(path, {
        ...options,
        headers: authHeaders,
      });
      setActivity({
        method: result.method,
        path: result.path,
        status: result.status,
        message: result.ok ? "Saved" : "Request failed",
        pending: false,
      });
      return result;
    } catch (error) {
      setActivity({
        method: options.method ?? "GET",
        path,
        status: "ERROR",
        message: error.message,
        pending: false,
      });
      return null;
    }
  }

  useEffect(() => {
    if (!identity) {
      return;
    }

    async function loadStorefront() {
      const [productResult, categoryResult, orderResult, ticketResult, healthResult, cartResult, cartSummaryResult] =
        await Promise.all([
          requestApi("/api/v1/products", { headers: authHeaders }),
          requestApi("/api/v1/categories", { headers: authHeaders }),
          requestApi("/api/v1/orders", { headers: authHeaders }),
          requestApi("/api/v1/support/tickets", { headers: authHeaders }),
          requestApi("/api/v1/system/health", { headers: authHeaders }),
          requestApi("/api/v1/cart", { headers: authHeaders }),
          requestApi("/api/v1/cart/summary", { headers: authHeaders }),
        ]);

      const catalogProducts = productResult.data?.data?.products ?? fallbackProducts;
      setProducts(catalogProducts);
      setCategories(categoryResult.data?.data?.categories ?? []);
      setOrders((current) => {
        const localOrders = current.filter((order) => order.isLocal);
        const apiOrders = orderResult.data?.data?.orders ?? [];
        return [...localOrders, ...apiOrders];
      });
      setTickets(ticketResult.data?.data?.tickets ?? []);
      applyApiCartState(cartResult.data?.data, cartSummaryResult.data?.data, catalogProducts);
      setActivity({
        method: "GET",
        path: "/api/v1/system/health",
        status: healthResult.status,
        message: "Storefront loaded",
        pending: false,
      });
    }

    loadStorefront().catch((error) => {
      setActivity({
        method: "GET",
        path: "/api/v1/products",
        status: "ERROR",
        message: error.message,
        pending: false,
      });
    });
  }, [authHeaders]);

  function updateCurrentCart(updater) {
    if (!identity) {
      return;
    }
    setCartsByUser((current) => ({
      ...current,
      [identity.user]: updater(current[identity.user] ?? []),
    }));
  }

  function updateSavedItems(updater) {
    if (!identity) {
      return;
    }
    setSavedItemsByUser((current) => ({
      ...current,
      [identity.user]: updater(current[identity.user] ?? []),
    }));
  }

  async function addToCart(product) {
    updateCurrentCart((current) => {
      const existing = current.find((item) => item.product.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.product.id === product.id ? { ...item, qty: item.qty + 1 } : item,
        );
      }
      return [...current, { product, qty: 1 }];
    });

    const result = await callApi("/api/v1/cart/items", {
      method: "POST",
      body: { productId: product.id, qty: 1 },
    });
    if (result?.ok) {
      await loadApiCartSnapshot();
    }
  }

  async function changeQuantity(productId, qty) {
    if (qty <= 0) {
      await removeItem(productId);
      return;
    }
    updateCurrentCart((current) =>
      current.map((item) => (item.product.id === productId ? { ...item, qty } : item)),
    );
    const result = await callApi(`/api/v1/cart/items/${productId}`, {
      method: "PATCH",
      body: { qty },
    });
    if (result?.ok) {
      await loadApiCartSnapshot();
    }
  }

  async function removeItem(productId) {
    updateCurrentCart((current) => current.filter((item) => item.product.id !== productId));
    const result = await callApi(`/api/v1/cart/items/${productId}`, { method: "DELETE" });
    if (result?.ok) {
      await loadApiCartSnapshot();
    }
  }

  async function searchProducts() {
    const query = searchTerm.trim();
    const result = query
      ? await callApi(`/api/v1/search/products?q=${encodeURIComponent(query)}`)
      : await callApi("/api/v1/products");
    const apiProducts = result?.data?.data?.products;
    if (Array.isArray(apiProducts)) {
      setProducts(apiProducts);
    }
  }

  function inspectPath(path) {
    callApi(path);
  }

  async function openCategory(categoryId) {
    const result = await callApi(`/api/v1/categories/${categoryId}/products`);
    const apiProducts = result?.data?.data?.products;
    if (Array.isArray(apiProducts)) {
      setProducts(apiProducts);
    }
  }

  async function loadSearchSuggestions() {
    const result = await callApi("/api/v1/search/suggestions?q=lap");
    setSearchSuggestions(result?.data?.data?.suggestions ?? []);
  }

  async function compareProducts() {
    const compareIds = visibleProducts.slice(0, 2).map((product) => product.id);
    const result = await callApi("/api/v1/products/compare", {
      method: "POST",
      body: { productIds: compareIds },
    });
    setComparedProducts(result?.data?.data?.products ?? []);
  }

  async function saveProductForLater(product) {
    const result = await callApi("/api/v1/cart/save-for-later", {
      method: "POST",
      body: { itemId: product.id },
    });
    if (!result?.ok) {
      return;
    }
    const savedItem = result.data?.data?.item ?? { id: product.id, product };
    updateSavedItems((current) => {
      if (current.some((item) => item.id === savedItem.id)) {
        return current;
      }
      return [...current, savedItem];
    });
    setActivity({
      method: "POST",
      path: "/api/v1/cart/save-for-later",
      status: result.status,
      message: result.data?.data?.message ?? `${product.name} saved for later.`,
      pending: false,
    });
    await loadApiCartSnapshot();
  }

  async function openProductDetail(product) {
    setSelectedProduct(product);
    setProductDetail(null);
    const result = await callApi(`/api/v1/products/${product.id}`);
    setProductDetail(result?.data?.data ?? null);
  }

  function closeProductDetail() {
    setSelectedProduct(null);
    setProductDetail(null);
  }

  async function applyCoupon() {
    if (cartItems.length === 0) {
      setActivity({
        method: "POST",
        path: "/api/v1/cart/coupons",
        status: "CLIENT",
        message: "Add an item before applying a coupon.",
        pending: false,
      });
      return;
    }
    const result = await callApi("/api/v1/cart/coupons", {
      method: "POST",
      body: { code: coupon, subtotal: totals.subtotal },
    });
    const couponData = result?.data?.data?.coupon;
    if (couponData) {
      setAppliedCoupon(couponData);
      setCoupon(couponData.code);
    }
    if (result?.ok) {
      await loadApiCartSnapshot();
    }
  }

  async function saveForLater() {
    if (cartItems.length === 0) {
      setActivity({
        method: "POST",
        path: "/api/v1/cart/save-for-later",
        status: "CLIENT",
        message: "There is no cart item to save.",
        pending: false,
      });
      return;
    }
    const item = cartItems[0];
    const result = await callApi("/api/v1/cart/save-for-later", {
      method: "POST",
      body: { itemId: item.product.id },
    });
    if (!result?.ok) {
      return;
    }
    const savedItem = result.data?.data?.item ?? { id: item.product.id, product: item.product };
    updateSavedItems((current) => {
      if (current.some((saved) => saved.id === savedItem.id)) {
        return current;
      }
      return [...current, savedItem];
    });
    updateCurrentCart((current) => current.filter((cartItem) => cartItem.product.id !== item.product.id));
    setActivity({
      method: "POST",
      path: "/api/v1/cart/save-for-later",
      status: result.status,
      message: result.data?.data?.message ?? `${item.product.name} saved for later.`,
      pending: false,
    });
    await loadApiCartSnapshot();
  }

  async function mergeSavedCart() {
    const result = await callApi("/api/v1/cart/merge", {
      method: "POST",
      body: { guestCartId: "guest-cart-001" },
    });
    const mergedItems = result?.data?.data?.items ?? [];
    updateCurrentCart((current) => {
      let next = [...current];
      mergedItems.forEach((item) => {
        const product = item.product ?? products.find((candidate) => candidate.id === item.id) ?? fallbackProducts[0];
        const existing = next.find((cartItem) => cartItem.product.id === product.id);
        if (existing) {
          next = next.map((cartItem) =>
            cartItem.product.id === product.id
              ? { ...cartItem, qty: cartItem.qty + (item.qty ?? 1) }
              : cartItem,
          );
        } else {
          next.push({ product, qty: item.qty ?? 1 });
        }
      });
      return next;
    });
    if (result?.ok) {
      await loadApiCartSnapshot();
    }
  }

  async function clearCart() {
    const result = await callApi("/api/v1/cart", { method: "DELETE" });
    if (result?.ok) {
      await loadApiCartSnapshot();
    }
  }

  async function browseCoupons() {
    const result = await callApi("/api/v1/coupons");
    setAvailableCoupons(result?.data?.data?.coupons ?? []);
  }

  async function redeemCoupon() {
    const result = await callApi("/api/v1/coupons/redeem", { method: "POST", body: { code: coupon } });
    const couponData = result?.data?.data?.coupon;
    if (couponData) {
      setAppliedCoupon(couponData);
      setCoupon(couponData.code);
    }
  }

  async function removeCoupon() {
    const result = await callApi(`/api/v1/cart/coupons/${appliedCoupon?.id ?? "c1001"}`, { method: "DELETE" });
    if (result?.ok) {
      await loadApiCartSnapshot();
    }
  }

  async function createOrder() {
    if (cartItems.length === 0) {
      setActivity({
        method: "POST",
        path: "/api/v1/orders",
        status: "CLIENT",
        message: "Add products to the cart before placing an order.",
        pending: false,
      });
      return;
    }
    const payload = {
      items: cartItems.map((item) => ({ productId: item.product.id, qty: item.qty })),
      total: totals.total,
    };
    const result = await callApi("/api/v1/orders", { method: "POST", body: payload });
    if (!result?.ok) {
      return;
    }

    const apiOrderId = result.data?.data?.orderId ?? "o-new";
    const orderId = `${apiOrderId}-${Date.now()}`;
    const completedOrder = {
      id: orderId,
      userId: userIdForLogin(identity.user),
      status: "PAID",
      total: totals.total,
      isLocal: true,
      items: cartItems.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        qty: item.qty,
      })),
    };

    setOrders((current) => [completedOrder, ...current]);
    await requestApi("/api/v1/cart", { method: "DELETE", headers: authHeaders });
    await loadApiCartSnapshot({ productCatalog: products });
    setActivity({
      method: "POST",
      path: "/api/v1/orders",
      status: result.status,
      message: `Order ${orderId} completed for ${identity.user}.`,
      pending: false,
    });
    setActiveSection("orders");
  }

  async function authorizePayment() {
    if (cartItems.length === 0) {
      setActivity({
        method: "POST",
        path: "/api/v1/payments/authorize",
        status: "CLIENT",
        message: "Payment authorization requires cart items.",
        pending: false,
      });
      return;
    }
    const result = await callApi("/api/v1/payments/authorize", {
      method: "POST",
      body: { amount: totals.total, methodId: "pm-001" },
    });
    setPaymentStatus(result?.data?.data?.payment ?? null);
  }

  async function capturePayment() {
    if (cartItems.length === 0) {
      setActivity({
        method: "POST",
        path: "/api/v1/payments/capture",
        status: "CLIENT",
        message: "Payment capture requires an authorized cart amount.",
        pending: false,
      });
      return;
    }
    const result = await callApi("/api/v1/payments/capture", {
      method: "POST",
      body: { paymentId: "pay-001", amount: totals.total },
    });
    setPaymentStatus(result?.data?.data?.payment ?? null);
  }

  async function loadPaymentMethods() {
    const result = await callApi("/api/v1/payment-methods");
    setPaymentMethods(result?.data?.data?.methods ?? []);
  }

  async function savePaymentMethod() {
    const result = await callApi("/api/v1/payment-methods", {
      method: "POST",
      body: { type: "CARD", token: "tok_test" },
    });
    const method = result?.data?.data?.method;
    if (method) {
      setPaymentMethods((current) => {
        if (current.some((item) => item.id === method.id)) {
          return current;
        }
        return [...current, method];
      });
    }
  }

  async function removePaymentMethod() {
    const methodId = paymentMethods[0]?.id ?? "pm-001";
    const result = await callApi(`/api/v1/payment-methods/${methodId}`, { method: "DELETE" });
    if (result?.ok) {
      setPaymentMethods((current) => current.filter((method) => method.id !== methodId));
    }
  }

  async function refreshPaymentStatus() {
    const result = await callApi("/api/v1/payments/pay-001");
    setPaymentStatus(result?.data?.data?.payment ?? null);
  }

  async function refundPayment() {
    const result = await callApi("/api/v1/payments/pay-001/refund", { method: "POST" });
    setPaymentStatus(result?.data?.data?.payment ?? null);
  }

  async function syncPaymentGateway() {
    const result = await callApi("/api/v1/payments/webhook/pg", {
      method: "POST",
      body: { paymentId: "pay-001", status: "PAID" },
    });
    setPaymentStatus(result?.data?.data?.payment ?? null);
  }

  function createTicket(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    callApi("/api/v1/support/tickets", {
      method: "POST",
      body: {
        subject: form.get("subject"),
        message: form.get("message"),
      },
    });
  }

  async function logout() {
    await requestApi("/api/v1/auth/logout", { method: "POST", headers: authHeaders });
    setIdentity(null);
    setApiCart(null);
    setApiCartSummary(null);
    setActiveSection("shop");
    setSearchTerm("");
    closeProductDetail();
  }

  async function cancelOrder(orderId) {
    const result = await callApi(`/api/v1/orders/${orderId}/cancel`, { method: "POST" });
    if (!result?.ok) {
      return;
    }
    setOrders((current) =>
      current.map((order) => (order.id === orderId ? { ...order, status: "CANCELLED" } : order)),
    );
  }

  async function returnOrder(orderId) {
    const result = await callApi(`/api/v1/orders/${orderId}/return-request`, { method: "POST" });
    if (!result?.ok) {
      return;
    }
    setOrders((current) =>
      current.map((order) => (order.id === orderId ? { ...order, status: "RETURN_REQUESTED" } : order)),
    );
  }

  async function reorder(orderId) {
    const sourceOrder = orders.find((order) => order.id === orderId);
    const result = await callApi(`/api/v1/orders/${orderId}/reorder`, { method: "POST" });
    if (!result?.ok || !sourceOrder) {
      return;
    }

    const reorderItems =
      Array.isArray(sourceOrder.items) && sourceOrder.items.length > 0
        ? sourceOrder.items
        : [{ productId: "p1001", qty: 1 }];

    const productsById = new Map(products.map((product) => [product.id, product]));
    updateCurrentCart((current) => {
      let next = [...current];
      reorderItems.forEach((item) => {
        const product = productsById.get(item.productId) ?? fallbackProducts[0];
        const existing = next.find((cartItem) => cartItem.product.id === product.id);
        if (existing) {
          next = next.map((cartItem) =>
            cartItem.product.id === product.id
              ? { ...cartItem, qty: cartItem.qty + (item.qty ?? 1) }
              : cartItem,
          );
        } else {
          next.push({ product, qty: item.qty ?? 1 });
        }
      });
      return next;
    });
    await Promise.all(
      reorderItems.map((item) =>
        requestApi("/api/v1/cart/items", {
          method: "POST",
          headers: authHeaders,
          body: { productId: item.productId, qty: item.qty ?? 1 },
        }),
      ),
    );
    await loadApiCartSnapshot({ productCatalog: products });
    setActivity({
      method: "POST",
      path: `/api/v1/orders/${orderId}/reorder`,
      status: result.status,
      message: "Reorder items were added to the cart.",
      pending: false,
    });
    setActiveSection("checkout");
  }

  return (
    <div className="mall-shell">
      {identity && (
        <MallHeader
          activeSection={activeSection}
          cartCount={cartItems.reduce((sum, item) => sum + item.qty, 0)}
          identity={identity}
          onLogout={logout}
          onOpenAdminPortal={() => setAdminPortalOpen(true)}
          onNavigate={setActiveSection}
          onSearch={setSearchTerm}
          searchTerm={searchTerm}
          sections={sections}
        />
      )}

      <main className="mall-main">
        {adminPortalOpen ? (
          <AdminPortal
            onBack={() => setAdminPortalOpen(false)}
            onLogin={setAdminSession}
            onLogout={() => setAdminSession(null)}
            session={adminSession}
          />
        ) : !identity ? (
          <LoginPage onLogin={setIdentity} onOpenAdminPortal={() => setAdminPortalOpen(true)} />
        ) : (
          <div className="content-column">
            {activeSection === "shop" && (
              <ProductGrid
                categories={categories}
                comparedProducts={comparedProducts}
                onAddToCart={addToCart}
                onCompareProducts={compareProducts}
                onLoadSuggestions={loadSearchSuggestions}
                onOpenCategory={openCategory}
                onOpenProduct={openProductDetail}
                onInspectProduct={inspectPath}
                onSaveProduct={saveProductForLater}
                onSearchProducts={searchProducts}
                products={visibleProducts}
                savedProductIds={savedItems.map((item) => item.id)}
                searchSuggestions={searchSuggestions}
                searchTerm={searchTerm}
              />
            )}

            {activeSection === "checkout" && (
              <CartCheckout
                apiCart={apiCart}
                apiCartSummary={apiCartSummary}
                cartItems={cartItems}
                coupon={coupon}
                appliedCoupon={appliedCoupon}
                availableCoupons={availableCoupons}
                onApplyCoupon={applyCoupon}
                onAuthorizePayment={authorizePayment}
                onBrowseCoupons={browseCoupons}
                onCapturePayment={capturePayment}
                onClearCart={clearCart}
                onCreateOrder={createOrder}
                onCouponChange={setCoupon}
                onLoadPaymentMethods={loadPaymentMethods}
                onMergeSavedCart={mergeSavedCart}
                onRefreshApiCart={() => loadApiCartSnapshot({ announce: true })}
                onRedeemCoupon={redeemCoupon}
                onRefundPayment={refundPayment}
                onRefreshPaymentStatus={refreshPaymentStatus}
                onRemoveCoupon={removeCoupon}
                onRemovePaymentMethod={removePaymentMethod}
                onQuantityChange={changeQuantity}
                onRemoveItem={removeItem}
                onSaveForLater={saveForLater}
                onSavePaymentMethod={savePaymentMethod}
                onSyncPaymentGateway={syncPaymentGateway}
                paymentMethods={paymentMethods}
                paymentStatus={paymentStatus}
                savedItems={savedItems}
                totals={totals}
              />
            )}

            {activeSection === "orders" && (
              <OrdersSupport
                onCancelOrder={cancelOrder}
                onCreateTicket={createTicket}
                onOpenTicket={(ticketId) => callApi(`/api/v1/support/tickets/${ticketId}`)}
                onRunAction={callApi}
                onReorder={reorder}
                onReturnOrder={returnOrder}
                isAdminView={false}
                orders={visibleOrders}
                tickets={tickets}
                user={identity.user}
              />
            )}

            {activeSection === "account" && (
              <AccountDashboard identity={identity} onAction={callApi} />
            )}

            {activeSection === "help" && (
              <HelpCenter onAction={callApi} />
            )}

            {activeSection === "partner" && (
              <PartnerDashboard identity={identity} onAction={callApi} />
            )}
          </div>
        )}
      </main>

      {identity && !adminPortalOpen && (
        <div
          className={`activity-toast ${
            Number(activity.status) >= 400 || activity.status === "ERROR" ? "is-error" : ""
          }`}
        >
          <strong>{activity.pending ? "Loading" : activity.status ?? "Ready"}</strong>
          <span>{activity.message}</span>
        </div>
      )}

      {selectedProduct && (
        <ProductDetailModal
          detail={productDetail}
          onAddToCart={addToCart}
          onClose={closeProductDetail}
          onInspectPath={inspectPath}
          onRunAction={callApi}
          product={selectedProduct}
        />
      )}

      {identity && !adminPortalOpen && (
        <footer className="mall-footer">
          <span>Checkout total: {money(totals.total)}</span>
          <span>Identity: {identity.user} / {identity.role}</span>
        </footer>
      )}
    </div>
  );
}
