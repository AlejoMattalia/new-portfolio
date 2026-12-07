import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import contact from "../api/contact.ts";

const originalEnv = { ...process.env };
const valid = { name: "Alejo", email: "visitor@example.com", phone: "3468530707", message: "Hola, quiero una web.", website: "" };
const request = (body = valid, options = {}) => new Request("https://portfolio.example/api/contact", {
  method: "POST",
  headers: { "Content-Type": "application/json", Origin: "https://portfolio.example" },
  body: JSON.stringify(body),
  ...options,
});
let send;

beforeEach(() => {
  process.env.RESEND_API_KEY = "test-key";
  process.env.RESEND_FROM_EMAIL = "Portfolio <contact@example.com>";
  process.env.CONTACT_TO_EMAIL = "owner@example.com";
  send = mock.method(globalThis, "fetch", async () => Response.json({ id: "email-id" }));
});
afterEach(() => {
  mock.restoreAll();
  for (const key of ["RESEND_API_KEY", "RESEND_FROM_EMAIL", "CONTACT_TO_EMAIL"]) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
});

test("sends to the configured owner and replies to the visitor", async () => {
  const response = await contact.fetch(request({ ...valid, to: "attacker@example.com" }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { success: true });
  const [url, options] = send.mock.calls[0].arguments;
  assert.equal(url, "https://api.resend.com/emails");
  const email = JSON.parse(options.body);
  assert.deepEqual(email.to, ["owner@example.com"]);
  assert.equal(email.reply_to, valid.email);
  assert.equal(email.from, process.env.RESEND_FROM_EMAIL);
  assert.ok(email.text.includes(valid.message));
  assert.ok(email.text.includes(valid.phone));
});

test("rejects invalid fields before contacting Resend", async () => {
  for (const body of [null, [], {}, { ...valid, name: "  " }, { ...valid, name: "a\r\nBcc: injected" }, { ...valid, email: "a\r\n@example.com" }, { ...valid, phone: "abc" }, { ...valid, message: "a".repeat(5001) }]) {
    assert.equal((await contact.fetch(request(body))).status, 400);
  }
  assert.equal(send.mock.callCount(), 0);
});

test("rejects malformed and oversized bodies", async () => {
  assert.equal((await contact.fetch(request(valid, { body: "{" }))).status, 400);
  assert.equal((await contact.fetch(request(valid, { body: "x".repeat(16385) }))).status, 413);
  assert.equal(send.mock.callCount(), 0);
});

test("rejects GET, cross-origin requests and non-JSON content", async () => {
  assert.equal((await contact.fetch(request(valid, { method: "GET", body: undefined }))).status, 405);
  assert.equal((await contact.fetch(request(valid, { headers: { "Content-Type": "application/json", Origin: "https://other.example" } }))).status, 403);
  assert.equal((await contact.fetch(request(valid, { headers: { "Content-Type": "text/plain" } }))).status, 415);
  assert.equal(send.mock.callCount(), 0);
});

test("discards honeypot submissions without sending mail", async () => {
  assert.equal((await contact.fetch(request({ ...valid, website: "spam" }))).status, 200);
  assert.equal(send.mock.callCount(), 0);
});

test("returns unavailable when credentials are missing", async () => {
  delete process.env.RESEND_API_KEY;
  assert.equal((await contact.fetch(request())).status, 503);
  assert.equal(send.mock.callCount(), 0);
});

test("does not report success on Resend errors or network failures", async () => {
  mock.method(console, "error", () => {});
  send.mock.mockImplementation(async () => Response.json({ message: "private provider error" }, { status: 403 }));
  const rejected = await contact.fetch(request());
  assert.equal(rejected.status, 502);
  assert.ok(!(await rejected.text()).includes("private provider error"));
  send.mock.mockImplementation(async () => { throw new Error("timeout"); });
  assert.equal((await contact.fetch(request())).status, 502);
  send.mock.mockImplementation(async () => Response.json({}));
  assert.equal((await contact.fetch(request())).status, 502);
});
