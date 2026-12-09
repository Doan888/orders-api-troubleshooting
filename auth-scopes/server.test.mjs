import { test } from "node:test";
import assert from "node:assert/strict";
import { createLabServer } from "./server.mjs";

test("token, scope and payload troubleshooting", async (t) => {
  const server = createLabServer();
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => { server.closeAllConnections(); server.close(); });
  const url = "http://127.0.0.1:" + server.address().port + "/orders/ORD-1001";
  const request = (method, token, quantity) => fetch(url, {
    method,
    headers: { ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(method === "PATCH" ? { "Content-Type": "application/json" } : {}) },
    ...(method === "PATCH" ? { body: JSON.stringify({ quantity }) } : {})
  });
  const cases = [
    ["GET", undefined, undefined, 401, "INVALID_TOKEN"],
    ["GET", "demo-invalid", undefined, 401, "INVALID_TOKEN"],
    ["GET", "demo-read", undefined, 200, null],
    ["PATCH", "demo-read", 3, 403, "INSUFFICIENT_SCOPE"],
    ["PATCH", "demo-write", "3", 400, "INVALID_QUANTITY"],
    ["PATCH", "demo-write", 3, 200, null],
    ["GET", "demo-read", undefined, 200, null]
  ];
  for (const [method, token, quantity, status, code] of cases) {
    const res = await request(method, token, quantity);
    assert.equal(res.status, status);
    const body = await res.json();
    if (code) assert.equal(body.code, code);
    else assert.equal(body.id, "ORD-1001");
    if (method === "PATCH" && status === 200) assert.equal(body.quantity, 3);
    if (status === 403) assert.equal(body.required_scope, "orders:write");
    if (method === "GET" && status === 200 && token === "demo-read") {
      assert.ok([1, 3].includes(body.quantity));
    }
  }
  const final = await request("GET", "demo-read");
  assert.equal((await final.json()).quantity, 3);
});
