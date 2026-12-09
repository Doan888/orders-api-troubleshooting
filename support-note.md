# Sample support note

**Issue:** A store integration could not create an order in the mock Orders API.

- **Reproduction:** Send `POST /orders` with `Content-Type: application/json` and `{"sku":"NOTEBOOK","quantity":"2"}`.
- **Expected under the contract:** The API rejects a quoted quantity; it accepts positive integers.
- **Observed:** HTTP 400 with `code: INVALID_QUANTITY` and `field: quantity`. A lookup of a known order returned 200, so the failure was specific to this create request.
- **Correction and verification:** Send the same JSON with `"quantity":2`. The API returns 201. A follow-up GET for the returned ID returns 200 with quantity 2.
- **Recommendation:** Send quantity as a number in the integration and test that it stays a positive integer. No API bug was reproduced in the lab; the mock behaved as designed.

**Customer-facing reply:** The API rejected the order because the quantity was sent as text. Please send `2` instead of `"2"`. In our test, that change created the order and we confirmed it could be retrieved using its new ID.
