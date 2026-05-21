import React, { useMemo, useState } from "react";
import { LockKeyhole, LogIn, ShieldCheck, UserRound } from "lucide-react";

import { requestApi, shopperAccounts } from "../api";

export function LoginPage({ onLogin, onOpenAdminPortal }) {
  const [user, setUser] = useState(shopperAccounts[0].user);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const selectedAccount = useMemo(
    () => shopperAccounts.find((account) => account.user === user) ?? shopperAccounts[0],
    [user],
  );

  async function submitLogin(event) {
    event.preventDefault();
    setError("");
    setPending(true);

    try {
      const result = await requestApi("/api/v1/auth/login", {
        method: "POST",
        body: { user, password },
      });

      if (!result.ok) {
        throw new Error(result.data?.detail?.message ?? "Account or password was not accepted.");
      }

      const session = result.data?.data?.session;
      onLogin({ user: session?.user ?? selectedAccount.user, role: session?.role ?? selectedAccount.role });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="login-page">
      <section className="login-hero">
        <div className="brand-block">
          <div className="brand-mark">M</div>
          <div>
            <span className="brand-kicker">MegaMall Enterprise</span>
            <h1>MegaMall</h1>
          </div>
        </div>
        <h2>Sign in to shop, buy, and manage orders.</h2>
        <p>Each customer keeps a separate cart and order view.</p>
      </section>

      <section className="login-card">
        <div className="admin-lock">
          <UserRound size={28} />
        </div>
        <span className="section-kicker">Customer login</span>
        <h2>Welcome back</h2>
        <form className="admin-login-form" onSubmit={submitLogin}>
          <label>
            Account
            <select value={user} onChange={(event) => setUser(event.target.value)}>
              {shopperAccounts.map((account) => (
                <option key={account.user} value={account.user}>
                  {account.label} ({account.user})
                </option>
              ))}
            </select>
          </label>
          <label>
            Password
            <input
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
              type="password"
              value={password}
            />
          </label>
          <div className="login-role-preview">
            <ShieldCheck size={16} />
            <span>{selectedAccount.email}</span>
            <strong>{selectedAccount.role}</strong>
          </div>
          {error && <p className="form-error">{error}</p>}
          <button disabled={pending} type="submit">
            <LogIn size={17} />
            {pending ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <button className="admin-login-shortcut" onClick={onOpenAdminPortal} type="button">
          <LockKeyhole size={17} />
          Admin Portal
        </button>
      </section>
    </section>
  );
}
