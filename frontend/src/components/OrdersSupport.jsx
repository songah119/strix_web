import React, { useState } from "react";
import { MessageCircle, PackageSearch, RefreshCcw, RotateCcw, Send, Undo2 } from "lucide-react";

import { money } from "../api";

export function OrdersSupport({
  isAdminView,
  onCancelOrder,
  onCreateTicket,
  onOpenTicket,
  onRunAction,
  onReorder,
  onReturnOrder,
  orders,
  tickets,
  user,
}) {
  const [lookupOrderId, setLookupOrderId] = useState("o1002");
  const [lookupResult, setLookupResult] = useState(null);

  async function runLookup(event, suffix = "") {
    event.preventDefault();
    const orderId = lookupOrderId.trim() || "o1002";
    const result = await onRunAction(`/api/v1/orders/${orderId}${suffix}`);
    setLookupResult(result?.data?.data ?? null);
  }

  async function runOrderAction(path, options) {
    const result = await onRunAction(path, options);
    setLookupResult(result?.data?.data ?? null);
  }

  return (
    <section className="orders-support-layout">
      <div className="orders-panel">
        <div className="section-heading compact">
          <div>
            <span className="section-kicker">Orders</span>
            <h2>{isAdminView ? "All orders" : `${user}'s orders`}</h2>
          </div>
          <PackageSearch size={22} />
        </div>
        <form className="order-lookup" onSubmit={(event) => runLookup(event)}>
          <label>
            Find an order
            <input value={lookupOrderId} onChange={(event) => setLookupOrderId(event.target.value)} />
          </label>
          <div>
            <button type="submit">Open</button>
            <button onClick={(event) => runLookup(event, "/invoice")} type="button">Invoice</button>
            <button onClick={(event) => runLookup(event, "/shipments")} type="button">Shipments</button>
          </div>
        </form>
        {lookupResult && (
          <div className="order-lookup-result">
            {lookupResult.order && (
              <>
                <strong>{lookupResult.order.id}</strong>
                <span>{lookupResult.order.status}</span>
              </>
            )}
            {lookupResult.invoiceNumber && (
              <>
                <strong>{lookupResult.invoiceNumber}</strong>
                <span>Invoice for {lookupResult.orderId}</span>
              </>
            )}
            {Array.isArray(lookupResult.shipments) && (
              <>
                <strong>{lookupResult.orderId}</strong>
                <span>{lookupResult.shipments.map((shipment) => `${shipment.id}: ${shipment.status}`).join(", ")}</span>
              </>
            )}
            {lookupResult.trackingStatus && (
              <>
                <strong>{lookupResult.shipmentId}</strong>
                <span>{lookupResult.trackingStatus}</span>
              </>
            )}
            {lookupResult.address && (
              <>
                <strong>{lookupResult.orderId}</strong>
                <span>Delivery city updated to {lookupResult.address.city}</span>
              </>
            )}
          </div>
        )}
        <div className="order-list">
          {orders.length === 0 ? (
            <div className="empty-state">No orders are mapped to this user.</div>
          ) : orders.map((order) => {
            const status = String(order.status);
            return (
              <article className="order-card" key={order.id}>
                <div>
                  <span className={`order-status status-${status.toLowerCase()}`}>
                    {status}
                  </span>
                  <h3>{order.id}</h3>
                  <p>User {order.userId}</p>
                  {Array.isArray(order.items) && order.items.length > 0 && (
                    <ul className="order-items">
                      {order.items.map((item) => (
                        <li key={`${order.id}-${item.productId}`}>
                          {item.name} x {item.qty}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <strong>{money(order.total)}</strong>
                <div className="order-actions">
                  <button onClick={() => onCancelOrder(order.id)} type="button">
                    <Undo2 size={16} />
                    {status === "CANCELLED" ? "Cancel again" : "Cancel"}
                  </button>
                  <button onClick={() => onReturnOrder(order.id)} type="button">
                    <RotateCcw size={16} />
                    {status === "RETURN_REQUESTED" ? "Return again" : "Return"}
                  </button>
                  <button onClick={() => onReorder(order.id)} type="button">
                    <RefreshCcw size={16} />
                    Reorder
                  </button>
                  <button onClick={() => runOrderAction(`/api/v1/orders/${order.id}`)} type="button">
                    <PackageSearch size={16} />
                    Details
                  </button>
                  <button onClick={() => runOrderAction(`/api/v1/orders/${order.id}/invoice`)} type="button">
                    <PackageSearch size={16} />
                    Invoice
                  </button>
                  <button
                    onClick={() =>
                      runOrderAction(`/api/v1/orders/${order.id}/delivery-address`, {
                        method: "PATCH",
                        body: { city: "Seoul" },
                      })
                    }
                    type="button"
                  >
                    <PackageSearch size={16} />
                    Address
                  </button>
                  <button onClick={() => runOrderAction(`/api/v1/orders/${order.id}/shipments`)} type="button">
                    <PackageSearch size={16} />
                    Shipments
                  </button>
                  <button onClick={() => runOrderAction("/api/v1/shipments/s1001/tracking")} type="button">
                    <PackageSearch size={16} />
                    Tracking
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="support-panel">
        <div className="section-heading compact">
          <div>
            <span className="section-kicker">Support</span>
            <h2>Tickets and chatbot</h2>
          </div>
          <MessageCircle size={22} />
        </div>
        <div className="ticket-list">
          {tickets.map((ticket) => (
            <button className="ticket-card" key={ticket.id} onClick={() => onOpenTicket(ticket.id)} type="button">
              <strong>{ticket.subject}</strong>
              <span>{ticket.status}</span>
            </button>
          ))}
        </div>
        <form className="support-composer" onSubmit={onCreateTicket}>
          <input name="subject" defaultValue="Refund status" />
          <textarea name="message" defaultValue="Please check my latest order." />
          <button type="submit">
            <Send size={17} />
            Create ticket
          </button>
        </form>
      </div>
    </section>
  );
}
