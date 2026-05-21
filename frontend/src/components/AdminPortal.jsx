import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, BarChart3, ClipboardList, LogOut, ShieldCheck, UsersRound } from "lucide-react";

import { requestApi } from "../api";

const adminWorkflows = [
  { label: "Users", method: "GET", path: "/api/v1/admin/users", icon: UsersRound },
  { label: "User status", method: "PATCH", path: "/api/v1/admin/users/u1001/status", body: { status: "ACTIVE" }, icon: UsersRound },
  { label: "Orders", method: "GET", path: "/api/v1/admin/orders", icon: ClipboardList },
  { label: "Order status", method: "PATCH", path: "/api/v1/admin/orders/o1001/status", body: { status: "REVIEWING" }, icon: ClipboardList },
  { label: "Create coupon", method: "POST", path: "/api/v1/admin/coupons", body: { code: "SPRING15", discount: 15 }, icon: BarChart3 },
  { label: "Create notice", method: "POST", path: "/api/v1/admin/notices", body: { title: "Shipping update", published: true }, icon: ClipboardList },
  { label: "Audit logs", method: "GET", path: "/api/v1/admin/audit-logs", icon: ClipboardList },
  { label: "Security events", method: "GET", path: "/api/v1/admin/security/events", icon: ShieldCheck },
  { label: "Sales report", method: "GET", path: "/api/v1/admin/reports/sales", icon: BarChart3 },
];

export function AdminPortal({ session, onBack, onLogin, onLogout }) {
  const [loginUser, setLoginUser] = useState("admin01");
  const [loginRole, setLoginRole] = useState("ADMIN");
  const [accessCode, setAccessCode] = useState("");
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [officeSummary, setOfficeSummary] = useState("User directory is ready.");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const adminHeaders = useMemo(() => {
    if (!session) {
      return {};
    }
    return {
      "X-User-Id": session.user,
      "X-User-Role": session.role,
    };
  }, [session]);

  async function loadUsers(headers = adminHeaders) {
    const result = await requestApi("/api/v1/admin/users", { headers });
    if (!result.ok) {
      throw new Error(result.data?.detail?.message ?? "Admin API request failed");
    }
    const loadedUsers = result.data?.data?.users ?? [];
    setUsers(loadedUsers);
    setSelectedUser((current) => current ?? loadedUsers[0] ?? null);
    setOfficeSummary(`Loaded ${loadedUsers.length} admin-visible users.`);
    return result;
  }

  async function selectUser(userId) {
    setPending(true);
    setError("");
    try {
      const result = await requestApi(`/api/v1/admin/users/${userId}`, { headers: adminHeaders });
      if (!result.ok) {
        throw new Error(result.data?.detail?.message ?? "Admin API request failed");
      }
      const user = result.data?.data?.user ?? users.find((item) => item.id === userId) ?? null;
      setSelectedUser(user);
      setOfficeSummary(`${user?.email ?? userId} profile opened.`);
    } catch (actionError) {
      setError(actionError.message);
    } finally {
      setPending(false);
    }
  }

  async function handleLogin(event) {
    event.preventDefault();
    setPending(true);
    setError("");

    try {
      const loginResult = await requestApi("/api/v1/auth/login", {
        method: "POST",
        body: { user: loginUser, role: loginRole, accessCode },
      });

      if (!loginResult.ok) {
        throw new Error(loginResult.data?.detail?.message ?? "Admin credentials were not accepted.");
      }

      const session = loginResult.data?.data?.session ?? { user: loginUser, role: loginRole };
      const headers = {
        "X-User-Id": session.user,
        "X-User-Role": session.role,
      };
      await loadUsers(headers);
      onLogin({ user: session.user, role: session.role });
    } catch (loginError) {
      setUsers([]);
      setSelectedUser(null);
      setError(loginError.message);
      setOfficeSummary("Admin access denied.");
    } finally {
      setPending(false);
    }
  }

  async function runAdminAction(operation) {
    setPending(true);
    setError("");
    try {
      const result = await requestApi(operation.path, {
        method: operation.method,
        body: operation.body,
        headers: adminHeaders,
      });
      if (!result.ok) {
        throw new Error(result.data?.detail?.message ?? "Admin API request failed");
      }
      if (operation.path === "/api/v1/admin/users") {
        const loadedUsers = result.data?.data?.users ?? [];
        setUsers(loadedUsers);
        setSelectedUser(loadedUsers[0] ?? null);
        setOfficeSummary(`Loaded ${loadedUsers.length} admin-visible users.`);
      } else if (operation.path === "/api/v1/admin/audit-logs") {
        const logs = result.data?.data?.logs ?? [];
        setOfficeSummary(`${logs.length} audit event reviewed by ${session.user}.`);
      } else if (operation.path === "/api/v1/admin/reports/sales") {
        const report = result.data?.data?.report;
        setOfficeSummary(
          report
            ? `30 day sales: ${Number(report.grossSales).toLocaleString()} KRW across ${report.orders} orders.`
            : "Sales report opened.",
        );
      } else {
        setOfficeSummary(`${operation.label} returned ${result.status}.`);
      }
    } catch (actionError) {
      setError(actionError.message);
    } finally {
      setPending(false);
    }
  }

  function handleLogout() {
    setUsers([]);
    setSelectedUser(null);
    setOfficeSummary("User directory is ready.");
    setError("");
    onLogout();
  }

  useEffect(() => {
    if (session) {
      loadUsers().catch((loadError) => setError(loadError.message));
    }
  }, [session]);

  if (!session) {
    return (
      <section className="admin-page">
        <button className="back-link" onClick={onBack} type="button">
          <ArrowLeft size={17} />
          Storefront
        </button>
        <div className="admin-login-card">
          <div className="admin-lock">
            <ShieldCheck size={28} />
          </div>
          <span className="section-kicker">Administrator access</span>
          <h2>Admin Portal</h2>
          <form className="admin-login-form" onSubmit={handleLogin}>
            <label>
              Admin user
              <input value={loginUser} onChange={(event) => setLoginUser(event.target.value)} />
            </label>
            <label>
              Role
              <select value={loginRole} onChange={(event) => setLoginRole(event.target.value)}>
                <option value="ADMIN">ADMIN</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              </select>
            </label>
            <label>
              Access code
              <input
                value={accessCode}
                onChange={(event) => setAccessCode(event.target.value)}
                placeholder="Enter admin access code"
                type="password"
              />
            </label>
            {error && <p className="form-error">{error}</p>}
            <button disabled={pending} type="submit">
              {pending ? "Checking..." : "Enter admin"}
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="admin-page">
      <div className="admin-topbar">
        <button className="back-link" onClick={onBack} type="button">
          <ArrowLeft size={17} />
          Storefront
        </button>
        <div>
          <span className="section-kicker">Admin homepage</span>
          <h2>Admin Office</h2>
        </div>
        <div className="admin-session">
          <span>{session.user}</span>
          <strong>{session.role}</strong>
          <button onClick={handleLogout} type="button">
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </div>

      <div className="admin-actions">
        {adminWorkflows.map((operation) => {
          const Icon = operation.icon;
          return (
            <button
              disabled={pending}
              key={`${operation.method}-${operation.path}`}
              onClick={() => runAdminAction(operation)}
              type="button"
            >
              <Icon size={17} />
              <span>{operation.label}</span>
            </button>
          );
        })}
      </div>

      {error && <p className="form-error admin-error">{error}</p>}

      <div className="admin-grid">
        <div className="admin-table-card">
          <div className="section-heading compact">
            <div>
              <span className="section-kicker">User management</span>
              <h2>User information</h2>
            </div>
            <span className="admin-count">{users.length} users</span>
          </div>
          <div className="admin-user-table">
            <div className="admin-user-head">
              <span>ID</span>
              <span>Email</span>
              <span>Role</span>
            </div>
            {users.map((user) => (
              <button
                className="admin-user-row"
                key={user.id}
                onClick={() => selectUser(user.id)}
                type="button"
              >
                <span>{user.id}</span>
                <span>{user.email}</span>
                <strong>{user.role}</strong>
              </button>
            ))}
          </div>
        </div>

        <aside className="admin-detail-card">
          <span className="section-kicker">User profile</span>
          <h2>{selectedUser ? selectedUser.email : "Select a user"}</h2>
          {selectedUser ? (
            <dl className="admin-profile-list">
              <div>
                <dt>User ID</dt>
                <dd>{selectedUser.id}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{selectedUser.email}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{selectedUser.role}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>ACTIVE</dd>
              </div>
            </dl>
          ) : (
            <p className="empty-state">No user selected.</p>
          )}
          <div className="admin-office-note">
            <strong>Office summary</strong>
            <span>{officeSummary}</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
