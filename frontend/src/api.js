export const shopperAccounts = [
  {
    label: "Customer 01",
    user: "customer01",
    userId: "u1001",
    email: "customer01@example.local",
    role: "CUSTOMER",
  },
  {
    label: "Customer 02",
    user: "customer02",
    userId: "u1002",
    email: "customer02@example.local",
    role: "CUSTOMER",
  },
  {
    label: "VIP Member",
    user: "vip01",
    userId: "u1003",
    email: "vip01@example.local",
    role: "VIP",
  },
  {
    label: "Partner Buyer",
    user: "partner01",
    userId: "u2001",
    email: "partner01@example.local",
    role: "PARTNER",
  },
  {
    label: "CS Agent",
    user: "cs01",
    userId: "u3001",
    email: "cs01@example.local",
    role: "CS_AGENT",
  },
];

export const productVisuals = {
  p1001: {
    tone: "steel",
    category: "Computing",
    image:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 720 520'%3E%3Crect width='720' height='520' fill='%23e8eef7'/%3E%3Crect x='120' y='118' width='480' height='285' rx='18' fill='%2314212f'/%3E%3Crect x='145' y='143' width='430' height='225' rx='8' fill='%234d8bd9'/%3E%3Cpath d='M175 332h370' stroke='%239ed2ff' stroke-width='18'/%3E%3Crect x='82' y='412' width='556' height='38' rx='17' fill='%239aa8b8'/%3E%3Cpath d='M240 428h240' stroke='%23627382' stroke-width='12'/%3E%3C/svg%3E",
  },
  p1002: {
    tone: "mint",
    category: "Display",
    image:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 720 520'%3E%3Crect width='720' height='520' fill='%23edf8f1'/%3E%3Crect x='110' y='86' width='500' height='310' rx='22' fill='%23243641'/%3E%3Crect x='136' y='112' width='448' height='252' rx='10' fill='%237dd9b9'/%3E%3Ccircle cx='238' cy='212' r='58' fill='%23fff4b8'/%3E%3Cpath d='M310 318c64-80 100-84 156-18 30-50 65-64 112-20v84H160v-20c46-54 94-62 150-26z' fill='%232d8a76'/%3E%3Crect x='328' y='395' width='64' height='48' fill='%2373848f'/%3E%3Crect x='235' y='440' width='250' height='28' rx='14' fill='%2390a2ae'/%3E%3C/svg%3E",
  },
  p1003: {
    tone: "amber",
    category: "Accessory",
    image:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 720 520'%3E%3Crect width='720' height='520' fill='%23fff6e5'/%3E%3Crect x='86' y='178' width='548' height='202' rx='32' fill='%23f1b84f'/%3E%3Cg fill='%23fff8e8'%3E%3Crect x='128' y='218' width='52' height='34' rx='8'/%3E%3Crect x='196' y='218' width='52' height='34' rx='8'/%3E%3Crect x='264' y='218' width='52' height='34' rx='8'/%3E%3Crect x='332' y='218' width='52' height='34' rx='8'/%3E%3Crect x='400' y='218' width='52' height='34' rx='8'/%3E%3Crect x='468' y='218' width='52' height='34' rx='8'/%3E%3Crect x='536' y='218' width='52' height='34' rx='8'/%3E%3Crect x='128' y='274' width='72' height='34' rx='8'/%3E%3Crect x='216' y='274' width='72' height='34' rx='8'/%3E%3Crect x='304' y='274' width='72' height='34' rx='8'/%3E%3Crect x='392' y='274' width='72' height='34' rx='8'/%3E%3Crect x='480' y='274' width='108' height='34' rx='8'/%3E%3Crect x='206' y='330' width='310' height='34' rx='8'/%3E%3C/g%3E%3C/svg%3E",
  },
};

export const userIdByLogin = {
  customer01: "u1001",
  customer02: "u1002",
  vip01: "u1003",
  partner01: "u2001",
  cs01: "u3001",
  admin01: "u9001",
  superadmin: "u9999",
};

export function userIdForLogin(user) {
  return userIdByLogin[user] ?? user;
}

export function money(value) {
  return `${Number(value || 0).toLocaleString()} KRW`;
}

export async function parseResponse(response) {
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return text;
  }
}

export async function requestApi(path, { method = "GET", headers = {}, body, file } = {}) {
  const init = {
    method,
    headers: { ...headers },
  };

  if (file) {
    const form = new FormData();
    form.append("file", file);
    init.body = form;
  } else if (body != null && method !== "GET") {
    init.headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(body);
  }

  const response = await fetch(path, init);
  const data = await parseResponse(response);

  return {
    ok: response.ok,
    status: response.status,
    path,
    method,
    data,
  };
}
