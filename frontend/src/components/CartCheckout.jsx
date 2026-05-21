import React from "react";
import { CreditCard, Minus, Plus, ReceiptText, RefreshCcw, ShoppingBag, TicketPercent, Trash2, Truck } from "lucide-react";

import { money, productVisuals } from "../api";

export function CartCheckout({
  apiCart,
  apiCartSummary,
  appliedCoupon,
  availableCoupons,
  cartItems,
  coupon,
  onApplyCoupon,
  onAuthorizePayment,
  onBrowseCoupons,
  onCapturePayment,
  onClearCart,
  onCreateOrder,
  onCouponChange,
  onLoadPaymentMethods,
  onMergeSavedCart,
  onQuantityChange,
  onRefreshApiCart,
  onRedeemCoupon,
  onRefundPayment,
  onRefreshPaymentStatus,
  onRemoveCoupon,
  onRemoveItem,
  onRemovePaymentMethod,
  onSaveForLater,
  onSavePaymentMethod,
  onSyncPaymentGateway,
  paymentMethods,
  paymentStatus,
  savedItems,
  totals,
}) {
  return (
    <section className="checkout-layout">
      <div className="section-heading full">
        <div>
          <span className="section-kicker">Checkout</span>
          <h2>Cart, coupon, payment, and purchase</h2>
        </div>
        <button onClick={onCreateOrder} type="button">
          <ShoppingBag size={17} />
          Complete purchase
        </button>
      </div>

      <div className="cart-panel">
        <h3>Shopping cart</h3>
        {cartItems.length === 0 ? (
          <div className="empty-state">Add products before checkout, payment, or order creation.</div>
        ) : (
          cartItems.map((item) => {
            const visual = productVisuals[item.product.id] ?? productVisuals.p1001;
            return (
              <div className="cart-row" key={item.product.id}>
                <img alt={`${item.product.name} preview`} src={visual.image} />
                <div>
                  <strong>{item.product.name}</strong>
                  <span>{money(item.product.price)}</span>
                </div>
                <div className="stepper">
                  <button onClick={() => onQuantityChange(item.product.id, item.qty - 1)} type="button">
                    <Minus size={15} />
                  </button>
                  <span>{item.qty}</span>
                  <button onClick={() => onQuantityChange(item.product.id, item.qty + 1)} type="button">
                    <Plus size={15} />
                  </button>
                </div>
                <button className="icon-button" onClick={() => onRemoveItem(item.product.id)} type="button" aria-label="Remove item">
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })
        )}
        <button className="secondary-action" onClick={onSaveForLater} type="button">
          Save selected item for later
        </button>
        {savedItems.length > 0 && (
          <div className="saved-list">
            <strong>Saved for later</strong>
            {savedItems.map((item) => (
              <span key={item.id}>{item.product?.name ?? item.id}</span>
            ))}
          </div>
        )}
        <div className="cart-tools">
          <button onClick={onMergeSavedCart} type="button">Merge saved cart</button>
          <button onClick={onClearCart} type="button">Clear cart</button>
        </div>
        <div className="api-snapshot-card">
          <div className="api-snapshot-head">
            <div>
              <span className="section-kicker">API Cart</span>
              <strong>{apiCart?.cartId ?? "cart-preview"}</strong>
            </div>
            <button onClick={onRefreshApiCart} type="button">
              <RefreshCcw size={16} />
              Refresh snapshot
            </button>
          </div>
          <div className="api-snapshot-meta">
            <span>{apiCart?.currency ?? "KRW"}</span>
            <span>{apiCartSummary?.itemCount ?? apiCart?.items?.length ?? 0} items</span>
          </div>
          {apiCart?.items?.length ? (
            <div className="api-snapshot-list">
              {apiCart.items.map((item) => (
                <div className="api-snapshot-row" key={item.id}>
                  <span>{item.product?.name ?? item.id}</span>
                  <strong>
                    {item.qty} x {money(item.product?.price ?? 0)}
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <p className="api-snapshot-empty">`GET /api/v1/cart` is connected. The server cart is currently empty.</p>
          )}
          {apiCart?.savedForLater?.length > 0 && (
            <div className="api-snapshot-saved">
              <strong>Saved via API</strong>
              <div>
                {apiCart.savedForLater.map((item) => (
                  <span key={item.id}>{item.product?.name ?? item.id}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <aside className="summary-panel">
        <h3>Order summary</h3>
        <div className="coupon-row">
          <input value={coupon} onChange={(event) => onCouponChange(event.target.value)} />
          <button onClick={onApplyCoupon} type="button">
            <TicketPercent size={17} />
            Apply
          </button>
        </div>
        <div className="cart-tools stacked">
          <button onClick={onBrowseCoupons} type="button">Browse coupons</button>
          <button onClick={onRedeemCoupon} type="button">Redeem coupon</button>
          <button onClick={onRemoveCoupon} type="button">Remove coupon</button>
        </div>
        {availableCoupons.length > 0 && (
          <div className="coupon-list">
            {availableCoupons.map((item) => (
              <div className="coupon-card" key={item.id}>
                <strong>{item.code}</strong>
                <span>{item.discount}% off</span>
              </div>
            ))}
          </div>
        )}
        {appliedCoupon && (
          <p className="checkout-status">
            Applied {appliedCoupon.code}: {appliedCoupon.discount}% discount
          </p>
        )}
        <dl>
          <div>
            <dt>Subtotal</dt>
            <dd>{money(totals.subtotal)}</dd>
          </div>
          <div>
            <dt>Discount</dt>
            <dd>{money(totals.discount)}</dd>
          </div>
          <div>
            <dt>Shipping</dt>
            <dd>{money(totals.shipping)}</dd>
          </div>
          <div className="grand-total">
            <dt>Total</dt>
            <dd>{money(totals.total)}</dd>
          </div>
        </dl>
        {apiCartSummary && (
          <div className="api-summary-box">
            <div className="api-summary-row">
              <span>Server subtotal</span>
              <strong>{money(apiCartSummary.subtotal)}</strong>
            </div>
            <div className="api-summary-row">
              <span>Server discount</span>
              <strong>{money(apiCartSummary.discount)}</strong>
            </div>
            <div className="api-summary-row">
              <span>`GET /api/v1/cart/summary` total</span>
              <strong>{money(apiCartSummary.total)}</strong>
            </div>
          </div>
        )}
        <div className="payment-actions">
          <button onClick={onAuthorizePayment} type="button">
            <CreditCard size={17} />
            Authorize
          </button>
          <button onClick={onCapturePayment} type="button">
            <ReceiptText size={17} />
            Capture
          </button>
        </div>
        <div className="cart-tools stacked">
          <button onClick={onLoadPaymentMethods} type="button">Show saved cards</button>
          <button onClick={onSavePaymentMethod} type="button">Save card</button>
          <button onClick={onRemovePaymentMethod} type="button">Remove card</button>
          <button onClick={onRefreshPaymentStatus} type="button">Check payment</button>
          <button onClick={onRefundPayment} type="button">Refund</button>
          <button onClick={onSyncPaymentGateway} type="button">Sync PG status</button>
        </div>
        {paymentMethods.length > 0 && (
          <div className="payment-method-list">
            {paymentMethods.map((method) => (
              <span key={method.id}>
                {method.type} ending {method.last4}
              </span>
            ))}
          </div>
        )}
        {paymentStatus && (
          <p className="checkout-status">
            Payment {paymentStatus.id}: {paymentStatus.status} · {money(paymentStatus.amount)}
          </p>
        )}
        <div className="delivery-note">
          <Truck size={18} />
          <span>Delivery status is available through shipment tracking.</span>
        </div>
      </aside>
    </section>
  );
}
