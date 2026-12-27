import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createApp } from "../src/app.js";
import { openDatabase } from "../src/db.js";

let server;
let db;
let base;

const listen = async (options) => {
  const app = await createApp(db, options);
  return new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
};

before(async () => {
  db = openDatabase(":memory:");
  server = await listen({ authLimit: 1000 });
  base = `http://localhost:${server.address().port}/api`;
});
after(() => {
  server.close();
  db.close();
});

// A tiny browser: remembers its session cookie between calls.
const client = () => {
  let cookie = "";
  return async (method, url, body) => {
    const res = await fetch(base + url, {
      method,
      headers: { "Content-Type": "application/json", cookie },
      body: body && JSON.stringify(body),
    });
    const set = res.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0];
    const raw = await res.text();
    return { status: res.status, body: raw ? JSON.parse(raw) : null, setCookie: set };
  };
};

let count = 0;
const signUp = async () => {
  const call = client();
  const email = `person${++count}@example.com`;
  const res = await call("POST", "/auth/register", {
    username: "person",
    email,
    password: "correct-horse",
  });
  assert.equal(res.status, 201);
  return { call, email, res };
};

test("sign-up starts a session and never exposes the password", async () => {
  const { call, email, res } = await signUp();
  assert.match(res.setCookie, /HttpOnly/);
  assert.match(res.setCookie, /SameSite=Lax/);
  assert.equal(res.body.onboarded, false);
  assert.ok(!JSON.stringify(res.body).toLowerCase().includes("password"));
  const row = db.prepare("SELECT password_hash FROM users WHERE email = ?").get(email);
  assert.ok(!row.password_hash.includes("correct-horse"));
  assert.equal((await call("GET", "/me")).body.email, email);
});

test("sign-in checks the password and ignores email case", async () => {
  const { email } = await signUp();
  const call = client();
  assert.equal((await call("POST", "/auth/login", { email, password: "wrong" })).status, 401);
  assert.equal(
    (await call("POST", "/auth/login", { email: "nobody@example.com", password: "x" })).status,
    401,
  );
  const ok = await call("POST", "/auth/login", {
    email: email.toUpperCase(),
    password: "correct-horse",
  });
  assert.equal(ok.status, 200);
});

test("duplicate emails and weak passwords are refused", async () => {
  const { email } = await signUp();
  const call = client();
  const again = { username: "x", email, password: "correct-horse" };
  assert.equal((await call("POST", "/auth/register", again)).status, 409);
  const weak = await call("POST", "/auth/register", {
    username: "x",
    email: "weak@example.com",
    password: "short",
  });
  assert.equal(weak.status, 400);
  assert.match(weak.body.error, /at least 8/);
});

test("sign-out ends the session on the server", async () => {
  const { call } = await signUp();
  const token = (await signUp()).res.setCookie.split(";")[0];
  const withToken = () => fetch(`${base}/me`, { headers: { cookie: token } });
  assert.equal((await withToken()).status, 200);
  await fetch(`${base}/auth/logout`, { method: "POST", headers: { cookie: token } });
  assert.equal((await withToken()).status, 401);
  assert.equal((await call("GET", "/me")).status, 200);
});

test("expired sessions are refused", async () => {
  const { call, res } = await signUp();
  db.prepare("UPDATE sessions SET expires_at = 1 WHERE user_id = ?").run(res.body.id);
  assert.equal((await call("GET", "/me")).status, 401);
});

test("private routes need a session", async () => {
  for (const url of ["/me", "/foods", "/activities", "/expenses"]) {
    assert.equal((await client()("GET", url)).status, 401);
  }
});

test("profile updates are saved, and unknown fields refused", async () => {
  const { call } = await signUp();
  const res = await call("PATCH", "/me", { name: "Asha", age: 28, diet: "veg", onboarded: true });
  assert.equal(res.status, 200);
  const me = (await call("GET", "/me")).body;
  assert.deepEqual([me.name, me.age, me.diet, me.onboarded], ["Asha", 28, "veg", true]);
  assert.equal((await call("PATCH", "/me", { email: "new@example.com" })).status, 400);
  assert.equal((await call("PATCH", "/me", { age: 500 })).status, 400);
  assert.equal((await call("PATCH", "/me", {})).status, 200);
});

const samples = {
  "/foods": { name: "Poha", calories: 350, mealType: "breakfast", date: "2026-01-31" },
  "/activities": { name: "Yoga", duration: 20, calories: 60, date: "2026-01-31" },
  "/expenses": { meal: "Thali", amount: 120.5, date: "2026-01-31" },
};

for (const [url, sample] of Object.entries(samples)) {
  test(`${url}: add, list and delete, private to each person`, async () => {
    const { call } = await signUp();
    const { call: stranger } = await signUp();
    const added = await call("POST", url, sample);
    assert.equal(added.status, 201);
    const { id, createdAt, ...rest } = added.body;
    assert.ok(id && createdAt);
    assert.deepEqual(rest, sample);
    assert.deepEqual((await call("GET", url)).body, [added.body]);
    assert.deepEqual((await stranger("GET", url)).body, []);
    assert.equal((await stranger("DELETE", `${url}/${id}`)).status, 404);
    assert.equal((await call("DELETE", `${url}/${id}`)).status, 204);
    assert.deepEqual((await call("GET", url)).body, []);
    assert.equal((await call("POST", url, { ...sample, date: "2026-02-31" })).status, 400);
  });
}

test("repeated sign-in attempts are limited", async () => {
  const limited = await listen({ authLimit: 2 });
  const url = `http://localhost:${limited.address().port}/api/auth/login`;
  const attempt = () =>
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "a@example.com", password: "guess" }),
    });
  const statuses = [await attempt(), await attempt(), await attempt()].map((r) => r.status);
  limited.close();
  assert.deepEqual(statuses, [401, 401, 429]);
});
