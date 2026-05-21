import React from "react";
import { Heart, PackageCheck, Plus, Search } from "lucide-react";

import { money, productVisuals } from "../api";

export function ProductGrid({
  categories,
  comparedProducts,
  onAddToCart,
  onCompareProducts,
  onInspectProduct,
  onLoadSuggestions,
  onOpenCategory,
  onOpenProduct,
  onSaveProduct,
  onSearchProducts,
  products,
  savedProductIds,
  searchSuggestions,
  searchTerm,
}) {
  return (
    <section className="shop-layout">
      <div className="hero-band">
        <div className="hero-copy">
          <span>Spring enterprise sale</span>
          <h2>Work gear, member perks, and fast checkout in one commerce hub.</h2>
          <p>Browse the catalog, add products to cart, apply coupons, and place orders from the same page.</p>
          <div className="hero-actions">
            <button onClick={onSearchProducts} type="button">
              <Search size={17} />
              Search products
            </button>
            <button onClick={onLoadSuggestions} type="button">
              <Search size={17} />
              Suggestions
            </button>
            <button onClick={onCompareProducts} type="button">
              <PackageCheck size={17} />
              Compare
            </button>
          </div>
        </div>
        <div className="hero-product">
          <img alt="Laptop Pro 16 product preview" src={productVisuals.p1001.image} />
        </div>
      </div>

      <div className="category-strip">
        {categories.map((category) => (
          <button key={category.id} onClick={() => onOpenCategory(category.id)} type="button">
            <PackageCheck size={17} />
            <span>{category.name}</span>
          </button>
        ))}
      </div>

      {(searchSuggestions.length > 0 || comparedProducts.length > 0) && (
        <div className="shop-insights">
          {searchSuggestions.length > 0 && (
            <div>
              <strong>Search suggestions</strong>
              <div>
                {searchSuggestions.map((suggestion) => (
                  <button key={suggestion} onClick={() => onInspectProduct(`/api/v1/search/products?q=${encodeURIComponent(suggestion)}`)} type="button">
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}
          {comparedProducts.length > 0 && (
            <div>
              <strong>Compare shortlist</strong>
              <div>
                {comparedProducts.map((product) => (
                  <span key={product.id}>
                    {product.name} · {money(product.price)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="section-heading">
        <div>
          <span className="section-kicker">Featured catalog</span>
          <h2>{searchTerm ? `Results for "${searchTerm}"` : "Recommended products"}</h2>
        </div>
        <button onClick={onSearchProducts} type="button">
          Refresh products
        </button>
      </div>

      <div className="product-grid">
        {products.map((product) => {
          const visual = productVisuals[product.id] ?? productVisuals.p1001;
          const isSaved = savedProductIds.includes(product.id);
          return (
            <article className={`product-card tone-${visual.tone}`} key={product.id}>
              <button
                className={`favorite-button ${isSaved ? "is-saved" : ""}`}
                onClick={() => onSaveProduct(product)}
                type="button"
                aria-label={`Save ${product.name}`}
              >
                <Heart size={17} />
              </button>
              <button className="product-image" onClick={() => onOpenProduct(product)} type="button">
                <img alt={`${product.name} preview`} src={visual.image} />
              </button>
              <div className="product-meta">
                <span>{visual.category}</span>
                <h3>{product.name}</h3>
                <p>{product.stock} units available through the inventory service.</p>
              </div>
              <div className="product-footer">
                <strong>{money(product.price)}</strong>
                <button className="ghost-action" onClick={() => onOpenProduct(product)} type="button">
                  Detail API
                </button>
                <button onClick={() => onAddToCart(product)} type="button">
                  <Plus size={17} />
                  Add
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
