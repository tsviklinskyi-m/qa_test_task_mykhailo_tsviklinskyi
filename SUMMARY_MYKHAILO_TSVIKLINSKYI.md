# Test Summary — Mykhailo Tsviklinskyi

## Framework & Tools

- **Test framework:** Playwright
- **Language:** JavaScript
- **AI assistant:** Cursor AI — used to accelerate development, apply Playwright best practices, improve code quality, structure bug reports, and write documentation.

> I believe every IT professional today should leverage AI tools in their daily work.
> I used Cursor AI to speed up implementation, maintain high code quality, follow best practices in Playwright architecture (Page Object Model, helpers, constants), and produce clear bug reports and documentation.

---

## Project Structure

```
tests/
  api/
    cart.spec.js        — cart creation and retrieval
    items.spec.js       — item management (add, remove, validation)
    discount.spec.js    — discount code application logic
    health.spec.js      — health check endpoint
  ui/
    shopping-cart.spec.js — end-to-end UI flows
    pages/
      BasePage.js         — shared page interactions
      ShoppingCartPage.js — Page Object for the cart UI
  helpers/
    api.js              — shared API helper (createCart)
    constants.js        — reusable test constants (UUIDs etc.)
  config/               — reserved for environment config
  assets/               — screenshots attached to bug reports
playwright.config.js    — dual-project config (api + ui)
BUG_REPORT.md           — all discovered bugs with full details
```

---

## Test Coverage

### API Tests — 14 test cases

| File | Test | Result |
|------|------|--------|
| `cart.spec.js` | Creates cart and returns 201 with valid cartId | ✅ Pass |
| `cart.spec.js` | Returns summary for an empty cart (200) | ✅ Pass |
| `items.spec.js` | Adds valid item (201) and summary reflects subtotals | ✅ Pass |
| `items.spec.js` | Rejects negative price (400) | ✅ Pass |
| `items.spec.js` | Rejects zero quantity (400) | ✅ Pass |
| `items.spec.js` | Rejects missing or non-string name (400) | ✅ Pass |
| `items.spec.js` | Returns 404 when cart does not exist | ✅ Pass |
| `items.spec.js` | Removes item (204) and summary is empty again | ✅ Pass |
| `items.spec.js` | Returns 404 when item is not in cart | ✅ Pass |
| `discount.spec.js` | Applies SAVE10 — 10% off cart subtotal | ✅ Pass |
| `discount.spec.js` | Applies SAVE20 — 20% of full subtotal (multi-item) | ❌ Fail (BUG #1) |
| `discount.spec.js` | Applies HALF — 50% off subtotal | ✅ Pass |
| `discount.spec.js` | Rejects unknown discount code (400) | ✅ Pass |
| `health.spec.js` | Returns 200 and status ok | ✅ Pass |

### UI Tests — 5 test cases

| Test | Result |
|------|--------|
| Required name: submit without name keeps field invalid | ✅ Pass |
| Adding items: row appears and line subtotal matches | ✅ Pass |
| Removing items: row disappears and totals reset | ✅ Pass |
| Discount: valid SAVE10 updates summary | ✅ Pass |
| Discount: SAVE20 on multi-item cart shows correct discount calculation | ❌ Fail (BUG #2) |

### Overall

| | Count |
|--|--|
| Total tests | 19 |
| Passed | 17 |
| Failed | 2 (expected — known bugs) |

---

## Bugs Found

| # | Title | Severity | Priority |
|---|-------|----------|----------|
| BUG #1 | API — Discount applies to first item only, not full subtotal | 🔴 HIGH | 🔴 P0 |
| BUG #2 | UI — Reflects wrong discount (same root cause as BUG #1) | 🔴 HIGH | 🔴 P0 |
| BUG #3 | API — No endpoint to remove applied discount code | 🟠 Medium | 🟠 P2 |
| BUG #4 | API — Zero-priced item accepted with no documented policy | 🟡 Low/Medium | 🟡 P3 |

Full details, reproduction steps, screenshots, and root cause analysis are in [BUG_REPORT.md](BUG_REPORT.md).

---

## What Was Tested vs Task Requirements

| Requirement | Status |
|-------------|--------|
| Cart creation and retrieval | ✅ |
| Adding items with valid data | ✅ |
| Adding items with invalid data (negative price, zero quantity, missing fields) | ✅ |
| Removing items from cart | ✅ |
| Applying valid discount codes (SAVE10, SAVE20, HALF) | ✅ |
| Applying invalid discount codes | ✅ |
| Cart total calculation accuracy | ✅ |
| Discount calculation accuracy | ✅ (bug detected and reported) |
| UI — form validation | ✅ |
| UI — add/remove items | ✅ |
| UI — apply discount codes | ✅ |
| UI — correct display of prices and totals | ✅ (bug detected and reported) |
| Health check endpoint | ✅ |
| Edge cases (zero price, missing discount removal) | ✅ (reported as BUG #3, BUG #4) |

---

## Assumptions Made

- `price: 0` is currently accepted by the API (validation allows `price >= 0`), but no business requirement explicitly allows or forbids free items — reported as BUG #4 for clarification.
- UI tests run against a locally started server (`npm start`) since Docker setup had build issues in the local environment.
- The `DELETE /cart/:cartId/discount` endpoint is absent from the application entirely — treated as a missing feature / bug (BUG #3).
