import React from "react";
import { PackageCheck, ShoppingCart, Star, Truck, X } from "lucide-react";

import { money, productVisuals } from "../api";

export function ProductDetailModal({ detail, onAddToCart, onClose, onInspectPath, onRunAction, product }) {
  const visual = productVisuals[product.id] ?? productVisuals.p1001;
  const productData = detail?.product ?? product;

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="product-modal" aria-labelledby="product-detail-title" role="dialog" aria-modal="true">
        <button className="modal-close" onClick={onClose} type="button" aria-label="Close product detail">
          <X size={18} />
        </button>
        <div className="modal-image">
          <img alt={`${productData.name} product detail`} src={visual.image} />
        </div>
        <div className="modal-content">
          <span className="section-kicker">{visual.category}</span>
          <h2 id="product-detail-title">{productData.name}</h2>
          <div className="rating-row">
            <Star size={17} />
            <Star size={17} />
            <Star size={17} />
            <Star size={17} />
            <Star size={17} />
            <span>4.8 member rating</span>
          </div>
          <p>
            Enterprise-ready product data with price, stock, review, and recommendation actions available from this detail view.
          </p>
          <dl className="detail-specs">
            <div>
              <dt>Price</dt>
              <dd>{money(productData.price)}</dd>
            </div>
            <div>
              <dt>Stock</dt>
              <dd>{productData.stock ?? "Available"} units</dd>
            </div>
            <div>
              <dt>Product ID</dt>
              <dd>{productData.id}</dd>
            </div>
          </dl>
          <div className="detail-actions">
            <button onClick={() => onAddToCart(productData)} type="button">
              <ShoppingCart size={17} />
              Add to cart
            </button>
            <button onClick={() => onInspectPath(`/api/v1/products/${productData.id}/recommendations`)} type="button">
              <PackageCheck size={17} />
              Recommendations
            </button>
            <button onClick={() => onInspectPath(`/api/v1/products/${productData.id}/price`)} type="button">
              <PackageCheck size={17} />
              Price check
            </button>
            <button onClick={() => onInspectPath(`/api/v1/products/${productData.id}/stock`)} type="button">
              <PackageCheck size={17} />
              Stock check
            </button>
            <button onClick={() => onInspectPath(`/api/v1/products/${productData.id}/reviews`)} type="button">
              <Star size={17} />
              Reviews
            </button>
            <button
              onClick={() =>
                onRunAction(`/api/v1/products/${productData.id}/reviews`, {
                  method: "POST",
                  body: { rating: 5, title: "Great" },
                })
              }
              type="button"
            >
              <Star size={17} />
              Write review
            </button>
            <button onClick={() => onRunAction("/api/v1/reviews/r1001", { method: "PATCH", body: { rating: 4 } })} type="button">
              <Star size={17} />
              Edit review
            </button>
            <button onClick={() => onRunAction("/api/v1/reviews/r1001/report", { method: "POST", body: { reason: "abuse" } })} type="button">
              <Star size={17} />
              Report review
            </button>
            <button onClick={() => onRunAction("/api/v1/reviews/r1001", { method: "DELETE" })} type="button">
              <Star size={17} />
              Delete review
            </button>
          </div>
          <div className="delivery-note detail-delivery">
            <Truck size={18} />
            <span>Delivery and shipment status are available after checkout.</span>
          </div>
        </div>
      </section>
    </div>
  );
}
