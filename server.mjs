import http from "node:http";
import { randomUUID } from "node:crypto";

const orders = new Map([["ORD-1001", { id: "ORD-1001", sku: "NOTEBOOK", quantity: 1 }]]);
const reply = (res, status, body, headers = {}) =>
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", ...headers })
    .end(JSON.stringify(body));

const server = http.createServer(async (req, res) => {
  const path = req.url.split("?")[0];
  if (req.method === "GET" && /^\/orders\/[^/]+$/.test(path)) {
    const order = orders.get(path.slice("/orders/".length));
    return order ? reply(res, 200, order) :
      reply(res, 404, { code: "ORDER_NOT_FOUND", message: "No order matches this ID." });
  }
  if (req.method === "POST" && path === "/orders") {
    if (req.headers["content-type"]?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return reply(res, 415, { code: "UNSUPPORTED_MEDIA_TYPE", message: "Send application/json." });
    }
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
      if (Buffer.byteLength(raw) > 4096) {
        return reply(res, 413, { code: "BODY_TOO_LARGE", message: "Maximum body size is 4 KiB." });
      }
    }
    let data;
    try { data = JSON.parse(raw); }
    catch { return reply(res, 400, { code: "INVALID_JSON", message: "Send valid JSON." }); }
    if (!data || typeof data.sku !== "string" || !data.sku.trim()) {
      return reply(res, 400, { code: "INVALID_SKU", field: "sku", message: "sku must be a non-empty string." });
    }
    if (!Number.isInteger(data.quantity) || data.quantity < 1) {
      return reply(res, 400, { code: "INVALID_QUANTITY", field: "quantity", message: "quantity must be a positive integer." });
    }
    const order = { id: "ORD-" + randomUUID(), sku: data.sku, quantity: data.quantity };
    orders.set(order.id, order);
    return reply(res, 201, order, { location: "/orders/" + order.id });
  }
  return reply(res, 404, { code: "ROUTE_NOT_FOUND", message: "No matching endpoint." });
});

const port = Number(process.env.PORT || 3000);
server.listen(port, "127.0.0.1", () => console.log("Mock Orders API: http://127.0.0.1:" + server.address().port));
