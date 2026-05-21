import React, { useEffect, useState } from "react";
import { Boxes, Link2, PackagePlus, ReceiptText, Truck } from "lucide-react";

export function PartnerDashboard({ identity, onAction }) {
  const [profile, setProfile] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [feedUrl, setFeedUrl] = useState("http://localhost:8000/api/v1/system/health");

  useEffect(() => {
    let mounted = true;
    async function loadPartner() {
      const [profileResult, productResult, orderResult, settlementResult] = await Promise.all([
        onAction("/api/v1/partner/profile"),
        onAction("/api/v1/partner/products"),
        onAction("/api/v1/partner/orders"),
        onAction("/api/v1/partner/settlements"),
      ]);
      if (!mounted) {
        return;
      }
      setProfile(profileResult?.data?.data ?? null);
      setProducts(productResult?.data?.data?.products ?? []);
      setOrders(orderResult?.data?.data?.orders ?? []);
      setSettlements(settlementResult?.data?.data?.settlements ?? []);
    }
    loadPartner();
    return () => {
      mounted = false;
    };
  }, [identity.user, identity.role]);

  return (
    <section className="partner-layout">
      <div className="partner-card">
        <div className="section-heading compact">
          <div>
            <span className="section-kicker">Seller center</span>
            <h2>{profile?.name ?? "Partner workspace"}</h2>
          </div>
          <Boxes size={22} />
        </div>
        <div className="settings-actions">
          <button onClick={() => onAction("/api/v1/partner/products", { method: "POST", body: { name: "Partner Dock", price: 179000 } })} type="button">
            <PackagePlus size={17} />
            Add product
          </button>
          <button onClick={() => onAction("/api/v1/partner/products/p1001", { method: "PATCH", body: { price: 2390000 } })} type="button">
            <PackagePlus size={17} />
            Edit listing
          </button>
          <button onClick={() => onAction("/api/v1/partner/products/p1001/stock", { method: "POST", body: { delta: 10 } })} type="button">
            <Boxes size={17} />
            Update stock
          </button>
        </div>
        <div className="mini-table">
          {products.map((product) => (
            <button key={product.id} onClick={() => onAction(`/api/v1/partner/products/${product.id}`, { method: "PATCH", body: { name: product.name } })} type="button">
              <span>{product.name}</span>
              <strong>{product.stock}</strong>
            </button>
          ))}
        </div>
      </div>

      <div className="partner-card">
        <div className="section-heading compact">
          <div>
            <span className="section-kicker">Fulfillment</span>
            <h2>Orders and shipping</h2>
          </div>
          <Truck size={22} />
        </div>
        <div className="mini-table">
          {orders.map((order) => (
            <button key={order.id} onClick={() => onAction(`/api/v1/partner/orders/${order.id}`)} type="button">
              <span>{order.id}</span>
              <strong>{order.status}</strong>
            </button>
          ))}
        </div>
        <button
          className="secondary-action"
          onClick={() =>
            onAction("/api/v1/partner/shipments", {
              method: "POST",
              body: { orderId: "o1001", carrier: "MegaShip" },
            })
          }
          type="button"
        >
          Create shipment
        </button>
      </div>

      <div className="partner-card">
        <div className="section-heading compact">
          <div>
            <span className="section-kicker">Settlement</span>
            <h2>Payouts and feed tools</h2>
          </div>
          <ReceiptText size={22} />
        </div>
        <div className="mini-table">
          {settlements.map((settlement) => (
            <button key={settlement.id} onClick={() => onAction(`/api/v1/partner/settlements/${settlement.id}`)} type="button">
              <span>{settlement.id}</span>
              <strong>{settlement.status}</strong>
            </button>
          ))}
        </div>
        <form
          className="support-composer"
          onSubmit={(event) => {
            event.preventDefault();
            onAction("/api/v1/integrations/preview", {
              method: "POST",
              body: { url: feedUrl },
            });
          }}
        >
          <input value={feedUrl} onChange={(event) => setFeedUrl(event.target.value)} />
          <button type="submit">
            <Link2 size={17} />
            Preview feed
          </button>
        </form>
      </div>
    </section>
  );
}
