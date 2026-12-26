import assert from "node:assert/strict";
const base = "http://127.0.0.1:3000/centre-api",
  tag = Date.now(),
  email = (i) => "qa-" + tag + "-" + i + "@serenity-test.example";
async function api(path, { token, body } = {}) {
  const resp = await fetch(base + path, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: body && JSON.stringify(body),
  });
  const text = await resp.text();
  return {
    ok: resp.ok,
    status: resp.status,
    data: text ? JSON.parse(text) : null,
  };
}
const sign = async (i) => {
  const r = await api("/auth/v1/signup", {
    body: {
      email: email(i),
      password: "Serenity-Test-" + tag,
      data: { name: "QA Test" },
    },
  });
  assert(r.ok, "Registration failed");
  return r.data.access_token;
};
const [a, b] = await Promise.all([sign(1), sign(2)]);
const day = new Date(Date.now() + 20 * 86400000).toISOString().slice(0, 10);
const baseBody = {
  program: "personal",
  visitor: "QA Test",
  address: email(1),
  telephone: "2025550142",
  preferred_date: day,
  preferred_time: "16:00",
  party: 1,
  note: "Functional verification",
};
const reserve = (token, body) =>
  api("/rest/v1/rpc/book_session", { token, body });
const first = { ...baseBody, request_id: crypto.randomUUID() },
  second = { ...baseBody, request_id: crypto.randomUUID(), address: email(2) };
const entries = await Promise.all([reserve(a, first), reserve(b, second)]);
assert.equal(
  entries.filter((r) => r.ok).length,
  1,
  "One private place must have just one owner",
);
const aWon = entries[0].ok,
  owner = aWon ? a : b,
  other = aWon ? b : a,
  body = aWon ? first : second;
assert(
  (await reserve(owner, body)).ok,
  "An identical retry returns the original reference",
);
const list = await api("/rest/v1/bookings?select=id", { token: owner });
assert.equal(list.data.length, 1);
assert.deepEqual(
  (await api("/rest/v1/bookings?select=id", { token: other })).data,
  [],
);
assert(!(await api("/rest/v1/bookings?select=id")).ok);
const cancel = (token) =>
  api("/rest/v1/rpc/cancel_session", {
    token,
    body: { booking_id: body.request_id },
  });
assert(!(await cancel(other)).ok);
assert((await cancel(owner)).ok);
const guest = await reserve(null, {
  ...baseBody,
  request_id: crypto.randomUUID(),
  program: "guided",
  preferred_time: "09:00",
  party: 3,
});
assert(guest.ok);
assert(
  !(
    await reserve(null, {
      ...baseBody,
      request_id: crypto.randomUUID(),
      party: -2,
    })
  ).ok,
);
assert(
  !(
    await reserve(null, {
      ...baseBody,
      request_id: crypto.randomUUID(),
      preferred_date: "2020-01-01",
    })
  ).ok,
);
assert(
  !(
    await reserve(null, {
      ...baseBody,
      request_id: crypto.randomUUID(),
      address: "invalid",
    })
  ).ok,
);
assert(
  !(
    await reserve(null, {
      ...baseBody,
      request_id: crypto.randomUUID(),
      telephone: "----++++",
    })
  ).ok,
);
console.log(
  "Passed member data isolation, owner-only cancellation, guest persistence, capacity contention, idempotency and invalid input checks.",
);
