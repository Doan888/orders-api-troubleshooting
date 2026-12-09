import http from "node:http";
import { pathToFileURL } from "node:url";

const tokens = new Map([
  ["demo-read", ["orders:read"]],
  ["demo-write", ["orders:read", "orders:write"]]
]);
export function createLabServer() {
  const order = { id: "ORD-1001", sku: "NOTEBOOK", quantity: 1 };
  return http.createServer(async (req, res) => {
    const reply = (status, body, headers = {}) => {
      res.writeHead(status, { "content-type": "application/json", ...headers });
      res.end(JSON.stringify(body));
    };
    if (req.url !== "/orders/ORD-1001")
      return reply(404, { code: "ORDER_NOT_FOUND" });
    if (!["GET", "PATCH"].includes(req.method))
      return reply(405, { code: "METHOD_NOT_ALLOWED" }, { Allow: "GET, PATCH" });
    const token = req.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1];
    const scopes = tokens.get(token);
    if (!scopes)
      return reply(401, { code: "INVALID_TOKEN" }, { "WWW-Authenticate": 'Bearer realm="orders-lab"' });
    const required = req.method === "GET" ? "orders:read" : "orders:write";
    if (!scopes.includes(required))
      return reply(403, { code: "INSUFFICIENT_SCOPE", required_scope: required },
        { "WWW-Authenticate": 'Bearer error="insufficient_scope", scope="' + required + '"' });
    if (req.method === "GET") return reply(200, order);
    if (req.headers["content-type"]?.split(";")[0].trim().toLowerCase() !== "application/json")
      return reply(415, { code: "UNSUPPORTED_MEDIA_TYPE" });
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
      if (Buffer.byteLength(raw) > 4096) return reply(413, { code: "BODY_TOO_LARGE" });
    }
    let body;
    try { body = JSON.parse(raw); } catch { return reply(400, { code: "INVALID_JSON" }); }
    if (!Number.isInteger(body?.quantity) || body.quantity < 1)
      return reply(400, { code: "INVALID_QUANTITY", field: "quantity" });
    order.quantity = body.quantity;
    return reply(200, order);
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createLabServer().listen(3001, "127.0.0.1", () => console.log("Auth lab: http://127.0.0.1:3001"));
}
