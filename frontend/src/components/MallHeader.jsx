import React from "react";
import { LockKeyhole, LogOut, Search, ShieldCheck, ShoppingCart, UserRound } from "lucide-react";

import { shopperAccounts } from "../api";

export function MallHeader({
  activeSection,
  cartCount,
  identity,
  onLogout,
  onOpenAdminPortal,
  onNavigate,
  onSearch,
  searchTerm,
  sections,
}) {
  const activeAccount =
    shopperAccounts.find((account) => account.user === identity.user) ?? shopperAccounts[0];

  return (
    <header className="mall-header">
      <div className="brand-block">
        <div className="brand-mark">M</div>
        <div>
          <span className="brand-kicker">MegaMall Enterprise</span>
          <h1>MegaMall</h1>
        </div>
      </div>

      <label className="search-box">
        <Search size={18} />
        <input
          value={searchTerm}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search products, orders, tickets"
        />
      </label>

      <div className="identity-bar">
        <div className="signed-in-user">
          <UserRound size={16} />
          <span>{activeAccount.label}</span>
        </div>
        <div className="role-badge">
          <ShieldCheck size={16} />
          <span>{activeAccount.role}</span>
        </div>
        <button className="logout-button" onClick={onLogout} type="button">
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>

      <nav className="main-nav" aria-label="MegaMall sections">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <button
              className={activeSection === section.id ? "is-active" : ""}
              key={section.id}
              onClick={() => onNavigate(section.id)}
              type="button"
            >
              <Icon size={17} />
              <span>{section.label}</span>
            </button>
          );
        })}
        <button className="admin-portal-link" onClick={onOpenAdminPortal} type="button">
          <LockKeyhole size={17} />
          <span>Admin Portal</span>
        </button>
        <button className="cart-counter" onClick={() => onNavigate("checkout")} type="button">
          <ShoppingCart size={17} />
          <span>{cartCount}</span>
        </button>
      </nav>

    </header>
  );
}
