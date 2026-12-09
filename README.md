# Orders API troubleshooting with Postman

A short, AI-assisted practice lab for technical support and integrations. The API, orders, and incident are simulated. No customer data, credentials, or production systems are involved.

## Support scenario

A store integration reports that an order cannot be created, even though looking up existing orders works. The request sends `"quantity": "2"`, but the Orders API expects a positive JSON integer. The goal is to isolate the failing field, change one thing, and verify that the new order is actually retrievable.

## Run it locally

1. Install Node.js 18 or newer. Clone or download this repository, then open a terminal in the folder.
2. Run `node server.mjs`. Leave it running at `http://127.0.0.1:3000`. No dependencies or API keys are needed. The mock stores new orders in memory and clears them on restart.
3. Open the **Postman desktop app** and import [orders-troubleshooting.postman_collection.json](orders-troubleshooting.postman_collection.json).
4. Run the five requests in order in the Collection Runner, or open each and click **Send**. In step 3 the collection saves the returned order ID for step 4. Check **Test Results** after each request.

| Step | Request | Expected | What it tells us |
| --- | --- | --- | --- |
| 1 | `GET /orders/ORD-1001` | `200 OK` | The API responds and a known order is available. This alone does not prove creation works. |
| 2 | `POST /orders` with `"quantity": "2"` | `400 Bad Request`, `INVALID_QUANTITY` | The JSON is syntactically valid, but the API rejects a string where it expects an integer. |
| 3 | Same POST with `"quantity": 2` | `201 Created` and a `Location` header | Only the type changed. The server created an order and returned its ID. |
| 4 | `GET /orders/{{createdOrderId}}` | `200 OK` | The returned order ID is retrievable and the quantity matches. |
| 5 | `GET /orders/ORD-9999` | `404 Not Found`, `ORDER_NOT_FOUND` | A missing order is a different failure from invalid input. |

The collection asserts status codes and checks response details. The [support note](support-note.md) shows how to summarize the issue for the integration owner.

**Try it yourself:** Change the quantity to `0` and predict the response before sending. Then try `3` and verify the created order using its returned ID. If the live system behaved differently from its documented contract, record the request, expected and actual results, and a timestamp or request ID, with sensitive values removed, before escalating.

## Next lab: authentication and authorization

Continue with [Authentication & Scopes](auth-scopes/README.md) to investigate missing tokens, insufficient permissions, invalid payloads and a verified order update. Includes a separate Postman collection and automated Node.js checks.
