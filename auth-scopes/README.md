# Authentication & authorization troubleshooting

A small AI-assisted learning lab for support and integration roles. All orders and bearer tokens are fictional. This is not an OAuth authorization server or production security implementation; it simulates a resource API checking tokens and granted scopes.

## Scenario

A merchant can retrieve an order but cannot update it. The investigation must distinguish a missing or invalid token (401), a valid token lacking write access (403), and a payload validation error (400).

## Run the lab

Requires Node.js 18+. From the repository root:

```sh
node auth-scopes/server.mjs
```

Keep the terminal open. Import [the Postman collection](auth-scopes.postman_collection.json) into Postman desktop. Run requests in order and inspect the status, response body and Test Results.

| Step | Request | Demo token | Expected |
| --- | --- | --- | --- |
| 1 | GET order | None | 401 INVALID_TOKEN |
| 2 | GET order | demo-invalid | 401 INVALID_TOKEN |
| 3 | GET order | demo-read | 200 OK |
| 4 | PATCH quantity to 3 | demo-read | 403 INSUFFICIENT_SCOPE |
| 5 | PATCH quantity to "3" | demo-write | 400 INVALID_QUANTITY |
| 6 | PATCH quantity to 3 | demo-write | 200 OK |
| 7 | GET order | demo-read | 200; quantity is 3 |

The tokens are hard-coded demo values. demo-read has orders:read; demo-write has orders:read and orders:write. Restart the server to reset the order.

To run the automated checks in a separate terminal (no server required):

```sh
node --test auth-scopes/server.test.mjs
```

## Diagnostic approach

- 401: check whether credentials are present and valid; in a real integration check expiry, audience and token renewal using authorized tools.
- 403: check granted scopes and resource-level access. Request only the minimum necessary permission through the legitimate authorization flow.
- 400: compare the request body against the documented API contract.
- 200: verify that the change persisted with a follow-up GET.
- Never include real bearer tokens, passwords or customer data in a support ticket. Record sanitized requests, timestamps, request IDs, expected and actual behavior, and business impact. Escalate when evidence suggests an API defect or when a correction is outside support permissions.

## Practice notes (to complete after running)

- Date / environment:
- Observed statuses:
- Which permission was missing?
- Why did the first write with a valid write token still fail?
- How did I verify the correction?
- What would I share with Engineering if the behavior differed from the contract?

The expected outcomes above are documented examples, not a claim of a completed personal investigation.
