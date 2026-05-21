import React, { useEffect, useState } from "react";
import { Bell, KeyRound, MapPin, ShieldCheck, UserPlus, UserRound } from "lucide-react";

export function AccountDashboard({ identity, onAction }) {
  const [profile, setProfile] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [membership, setMembership] = useState(null);
  const [points, setPoints] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [email, setEmail] = useState(`${identity.user}@example.local`);
  const [nickname, setNickname] = useState("Mega shopper");
  const [linkedUserId, setLinkedUserId] = useState("u1002");
  const [linkedProfile, setLinkedProfile] = useState(null);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [securityEvents, setSecurityEvents] = useState([]);

  useEffect(() => {
    let mounted = true;
    async function loadAccount() {
      const [authResult, profileResult, addressResult, membershipResult, pointResult, sessionResult] =
        await Promise.all([
          onAction("/api/v1/auth/me"),
          onAction("/api/v1/users/me"),
          onAction("/api/v1/users/me/addresses"),
          onAction("/api/v1/membership/status"),
          onAction("/api/v1/membership/points"),
          onAction("/api/v1/auth/sessions"),
        ]);
      if (!mounted) {
        return;
      }
      setProfile(profileResult?.data?.data?.profile ?? authResult?.data?.data?.profile ?? identity);
      setAddresses(addressResult?.data?.data?.addresses ?? []);
      setMembership(membershipResult?.data?.data ?? null);
      setPoints(pointResult?.data?.data?.points ?? null);
      setSessions(sessionResult?.data?.data?.sessions ?? []);
    }
    loadAccount();
    return () => {
      mounted = false;
    };
  }, [identity.user, identity.role]);

  async function saveProfile(event) {
    event.preventDefault();
    const result = await onAction("/api/v1/users/me", {
      method: "PATCH",
      body: { nickname },
    });
    if (result?.ok) {
      setProfile((current) => ({ ...(current ?? identity), nickname }));
    }
  }

  async function changeEmail(event) {
    event.preventDefault();
    const result = await onAction("/api/v1/users/me/email", {
      method: "POST",
      body: { email },
    });
    const nextEmail = result?.data?.data?.email ?? email;
    if (result?.ok) {
      setProfile((current) => ({ ...(current ?? identity), email: nextEmail }));
      setEmail(nextEmail);
    }
  }

  async function addAddress() {
    const result = await onAction("/api/v1/users/me/addresses", {
      method: "POST",
      body: { label: "home", city: "Seoul" },
    });
    const address = result?.data?.data?.address;
    if (address) {
      setAddresses((current) => [
        ...current,
        { id: result.data.data.addressId ?? `addr-${Date.now()}`, label: address.label ?? "home", city: address.city ?? "Seoul" },
      ]);
    }
  }

  async function updateAddress(addressId) {
    const result = await onAction(`/api/v1/users/me/addresses/${addressId}`, {
      method: "PATCH",
      body: { city: "Incheon" },
    });
    if (result?.ok) {
      setAddresses((current) =>
        current.map((address) => (address.id === addressId ? { ...address, city: "Incheon" } : address)),
      );
    }
  }

  async function removeAddress(addressId) {
    const result = await onAction(`/api/v1/users/me/addresses/${addressId}`, { method: "DELETE" });
    if (result?.ok) {
      setAddresses((current) => current.filter((address) => address.id !== addressId));
    }
  }

  function addSecurityEvent(label) {
    setSecurityEvents((current) => [{ id: `${label}-${Date.now()}`, label }, ...current].slice(0, 4));
  }

  async function updateConsent() {
    const result = await onAction("/api/v1/users/me/consents", { method: "PATCH", body: { marketing: true } });
    if (result?.ok) {
      setMarketingConsent(true);
      addSecurityEvent("Marketing consent enabled");
    }
  }

  async function verifyMfa() {
    const result = await onAction("/api/v1/auth/mfa/verify", { method: "POST", body: { channel: "totp", code: "000000" } });
    if (result?.ok) {
      addSecurityEvent("MFA verified with TOTP");
    }
  }

  async function refreshSession() {
    const result = await onAction("/api/v1/auth/refresh", { method: "POST", body: { refreshToken: "refresh-token" } });
    if (result?.ok) {
      addSecurityEvent("Session refreshed");
    }
  }

  async function requestPasswordReset() {
    const result = await onAction("/api/v1/auth/password/reset-request", { method: "POST", body: { email } });
    if (result?.ok) {
      addSecurityEvent(`Reset link sent to ${email}`);
    }
  }

  async function confirmPasswordReset() {
    const result = await onAction("/api/v1/auth/password/reset-confirm", { method: "POST", body: { token: "reset-token" } });
    if (result?.ok) {
      addSecurityEvent("Password reset confirmed");
    }
  }

  async function inviteMember() {
    const result = await onAction("/api/v1/auth/register", { method: "POST", body: { email: "new.user@example.local" } });
    if (result?.ok) {
      addSecurityEvent(`Invited ${result.data?.data?.email ?? "new.user@example.local"}`);
    }
  }

  async function removeSession(sessionId) {
    const result = await onAction(`/api/v1/auth/sessions/${sessionId}`, { method: "DELETE" });
    if (result?.ok) {
      setSessions((current) => current.filter((session) => session.id !== sessionId));
      addSecurityEvent(`Removed session ${sessionId}`);
    }
  }

  async function openLinkedProfile(event) {
    event.preventDefault();
    const userId = linkedUserId.trim() || "u1002";
    const result = await onAction(`/api/v1/users/${userId}`);
    setLinkedProfile(result?.data?.data?.user ?? null);
  }

  return (
    <section className="account-layout">
      <div className="account-card profile-card">
        <div className="section-heading compact">
          <div>
            <span className="section-kicker">Account</span>
            <h2>Profile and membership</h2>
          </div>
          <UserRound size={22} />
        </div>
        <dl className="profile-summary">
          <div>
            <dt>User</dt>
            <dd>{profile?.user ?? identity.user}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{profile?.email ?? email}</dd>
          </div>
          <div>
            <dt>Name</dt>
            <dd>{profile?.nickname ?? nickname}</dd>
          </div>
          <div>
            <dt>Role</dt>
            <dd>{profile?.role ?? identity.role}</dd>
          </div>
          <div>
            <dt>Tier</dt>
            <dd>{membership?.tier ?? "STANDARD"}</dd>
          </div>
          <div>
            <dt>Points</dt>
            <dd>{Number(points ?? 0).toLocaleString()}</dd>
          </div>
        </dl>
        <form className="account-form" onSubmit={saveProfile}>
          <label>
            Display name
            <input value={nickname} onChange={(event) => setNickname(event.target.value)} />
          </label>
          <button type="submit">Save profile</button>
        </form>
        <form className="account-form" onSubmit={changeEmail}>
          <label>
            Email
            <input value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <button type="submit">Change email</button>
        </form>
      </div>

      <div className="account-card">
        <div className="section-heading compact">
          <div>
            <span className="section-kicker">Delivery</span>
            <h2>Saved addresses</h2>
          </div>
          <MapPin size={22} />
        </div>
        <div className="address-list">
          {addresses.map((address) => (
            <article className="address-card" key={address.id}>
              <strong>{address.label}</strong>
              <span>{address.city}</span>
              <div>
                <button
                  onClick={() => updateAddress(address.id)}
                  type="button"
                >
                  Update
                </button>
                <button
                  onClick={() => removeAddress(address.id)}
                  type="button"
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
        <button
          className="secondary-action"
          onClick={addAddress}
          type="button"
        >
          Add address
        </button>
      </div>

      <div className="account-card">
        <div className="section-heading compact">
          <div>
            <span className="section-kicker">Preferences</span>
            <h2>Consent and security</h2>
          </div>
          <ShieldCheck size={22} />
        </div>
        <div className="settings-actions">
          <button onClick={updateConsent} type="button">
            <Bell size={17} />
            {marketingConsent ? "Marketing enabled" : "Marketing consent"}
          </button>
          <button onClick={verifyMfa} type="button">
            <KeyRound size={17} />
            Verify MFA
          </button>
          <button onClick={refreshSession} type="button">
            <ShieldCheck size={17} />
            Refresh session
          </button>
          <button onClick={requestPasswordReset} type="button">
            <KeyRound size={17} />
            Send reset link
          </button>
          <button onClick={confirmPasswordReset} type="button">
            <KeyRound size={17} />
            Confirm reset
          </button>
          <button onClick={inviteMember} type="button">
            <UserPlus size={17} />
            Invite member
          </button>
        </div>
        {securityEvents.length > 0 && (
          <div className="security-event-list">
            {securityEvents.map((event) => (
              <span key={event.id}>{event.label}</span>
            ))}
          </div>
        )}
        <form className="account-form linked-profile-form" onSubmit={openLinkedProfile}>
          <label>
            Linked profile
            <input value={linkedUserId} onChange={(event) => setLinkedUserId(event.target.value)} />
          </label>
          <button type="submit">
            <UserRound size={17} />
            Open linked profile
          </button>
        </form>
        {linkedProfile && (
          <div className="linked-profile-result">
            <strong>{linkedProfile.email ?? linkedProfile.id}</strong>
            <span>{linkedProfile.id}</span>
            <span>{linkedProfile.role}</span>
          </div>
        )}
        <div className="session-list">
          {sessions.map((session) => (
            <button
              className="session-row"
              key={session.id}
              onClick={() => removeSession(session.id)}
              type="button"
            >
              <span>{session.device}</span>
              <strong>{session.active ? "Active" : "Remove"}</strong>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
