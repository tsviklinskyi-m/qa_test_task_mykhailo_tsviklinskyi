# BUG REPORTS

## BUG #1: API - Discount code applies to the first item only

### 1. Links:
**Environment:** Local Development

**URL to the test Environment:** http://localhost:3000

### 2. Need to fix: Discount is calculated on first item instead of full cart subtotal (affects all discount codes)

**Steps to reproduce (API):**
- Start the application (`npm start`)
- Create a new cart via API POST `/cart`
- Add multiple items to cart:
  - POST `/cart/{cartId}/items` with `{ "name": "A", "price": 30, "quantity": 1 }`
  - POST `/cart/{cartId}/items` with `{ "name": "B", "price": 70, "quantity": 1 }`
- Apply discount: POST `/cart/{cartId}/discount` with `{ "code": "SAVE20" }`
- Get cart summary: GET `/cart/{cartId}`

**Actual result:**
- subtotal: $100
- discount: $6
- total: $94

**Expected result:**
- subtotal: $100
- discount: $20
- total: $80

### 3. Test environments:
**Desktop:** macOS Tahoe 26.3.1 - Chrome 146.0.7680.154 (arm64)
**Mobile:** N/A

### 4. Severity: 🔴 HIGH
### 5. Priority: 🔴 P0

### 6. Root Cause Analysis:
In `src/index.js`, discount uses `items[0].subtotal` instead of summed cart subtotal.

### 7. Impact:
- incorrect pricing in API responses
- potential revenue loss

### 8. Test Evidence:
- API test `tests/api/discount.spec.js:30` fails (expects $20)

### 9. Screenshot:
![API discount bug](tests/assets/discount-bug-api.png)

---

## BUG #2: UI - Discount code applies to the first item only

### 1. Links:
Environment: Local Development

URL to the test Environment: http://localhost:3000

### 2. Need to fix: Discount is calculated on first item instead of full cart subtotal (affects all discount codes)

**Steps to reproduce (UI/manual):**
- Open UI at `http://localhost:3000`
- Add item 1: name `test`, price `1`, quantity `1`
- Add item 2: name `test2`, price `2`, quantity `1`
- Add item 3: name `test3`, price `100`, quantity `10`
- Enter `SAVE10`, `SAVE20` or `HALF` and click `Apply` (or other valid code)

**Actual result:**
- Subtotal around $103 (or $100)
- Discount shown as $0.10 (for SAVE10) or $6.00 (for SAVE20)
- Total shown $1002.90 (or $94.00)

**Expected result:**
- Subtotal same
- Discount 10% for SAVE10 or 20% for SAVE20 on full subtotal
- Total reflecting correct discount

### 3. Test environments:
Desktop: macOS Tahoe 26.3.1 - Chrome 146.0.7680.154 (arm64)
Mobile: N/A

### 4. Severity: 🔴 HIGH
### 5. Priority: 🔴 P0

### 6. Root Cause Analysis:
Frontend reads calculated discount from API, but API discount is wrong; UI reflects this bug.

### 7. Impact:
- Users see incorrect total
- UX trust lost

### 8. Test Evidence:
- UI test `tests/ui/shopping-cart.spec.js:88` fails
- Screenshot attached below

### 9. Screenshot:
![UI discount bug](tests/assets/discount-bug-ui.png)

---

## BUG #3: API - No endpoint to remove applied discount code

### 1. Links:
**Environment:** Local Development

**URL to the test Environment:** http://localhost:3000

### 2. Need to fix: currently there is no API route to clear an applied discount code from a cart

**Steps to reproduce (API):**
- Start the application (`npm start`)
- Create a new cart via API POST `/cart`
- Add item: POST `/cart/{cartId}/items` `{ "name": "A", "price": 100, "quantity": 1 }`
- Apply discount: POST `/cart/{cartId}/discount` `{ "code": "SAVE10" }`
- Attempt to clear discount: DELETE `/cart/{cartId}/discount`

**Actual result:**
- response: 404 Not Found (or route missing)
- discount remains applied for cart

**Expected result:**
- response: 204 No Content (or 200)
- discountCode becomes null
- discount becomes 0

### 3. Test environments:
**Desktop:** macOS Tahoe 26.3.1 - Chrome 146.0.7680.154 (arm64)
**Mobile:** N/A

### 4. Severity: 🟠 Medium
### 5. Priority: 🟠 P2

### 6. Root Cause Analysis:
No API controller exists for `DELETE /cart/:cartId/discount` and business flow lacks unapply path.

### 7. Impact:
- users cannot revert a discount if code entered by mistake
- frontend must keep user experience workaround

### 8. Test Evidence:
- missing API endpoint

### 9. Screenshot:
![No remove discount endpoint](tests/assets/no-remove-discount-functionality.png)

---

## BUG #4: API - Zero-priced product behavior is unclear

### 1. Links:
**Environment:** Local Development

**URL to the test Environment:** http://localhost:3000

### 2. Need to fix: system currently accepts `price: 0` in item creation, but requirement is unclear

**Steps to reproduce (API):**
- Start the application (`npm start`)
- Create a new cart via API POST `/cart`
- Add item with zero price: POST `/cart/{cartId}/items` `{ "name": "Freebie", "price": 0, "quantity": 1 }`

**Actual result:**
- response 201 created (item accepted)
- cart subtotal 0, discount logic / semantics may be inconsistent as edge case

**Expected result:**
- clarify requirements: either reject with `400 Invalid price` or accept as valid free item consistently

### 3. Test environments:
**Desktop:** macOS Tahoe 26.3.1 - Chrome 146.0.7680.154 (arm64)
**Mobile:** N/A

### 4. Severity: 🟡 Low/Medium
### 5. Priority: 🟡 P3

### 6. Root Cause Analysis:
Validation rule in `POST /cart/:cartId/items` checks `price < 0` only, so `price = 0` is treated as allowed but edge case behavior is not defined.

### 7. Impact:
- potential confusion in pricing policy
- may allow unintended zero-value items in orders

### 8. Test Evidence:
- no existing API test for `price: 0` and current request behavior allows it

### 9. Screenshot:
![Zero price product](tests/assets/zero-price-product.png)

---

## Template for Future Bug Reports

```
# BUG REPORTS

## BUG #[NUMBER]: [SHORT TITLE]

### 1. Links:
Environment: [Production/Staging/Local]

URL to the test Environment: [URL]

### 2. Need to fix: [Brief description]

**Steps to reproduce:**
- [Step 1]
- [Step 2]
- [Step 3]

**Actual result:** [What actually happens]
**Expected result:** [What should happen]

### 3. Test environments:
Desktop: [OS - Browser - Resolution - Version]
Mobile: [Device - OS - Browser]

### 4. Severity: [Critical/High/Medium/Low]

### 5. Priority: [P0/P1/P2/P3]

### 6. Root Cause Analysis:
[Technical details of the bug]

### 7. Impact:
[Business/technical impact]

### 8. Test Evidence:
[Test cases that demonstrate the bug]

### 9. Screenshot:
![Bug screenshot](path/to/screenshot.png)
```