# Take-Home Briefing — USPS Shipping Label (EasyPost)

## 🎯 Goal

Build a prototype in **Next.js 14+ (App Router)**, React, and TypeScript that allows the user to:

1. Enter shipping addresses (from/to, US only) and package attributes (weight and dimensions).
2. Create a shipment via EasyPost and fetch available **USPS rates**.
3. Select a USPS rate and **generate a shipping label** (PDF/PNG).
4. Display the label with an option to print.

The task is time-boxed (~4h). The expectation is a functional prototype, not a production-ready product.

---

## 📌 Assumptions

- **Scope**: Domestic US shipments only.
- **Address validation**: Use EasyPost Address Verify to normalize/validate addresses.
- **Carrier**: USPS only (filter rates).
- **Label format**: Default to PDF (fallback to PNG if needed).
- **Auth**: API key stored server-side only (never exposed to client).
- **One label at a time** (no history, no login).
- **Mode**: Test mode (no real charges).

---

## 🏗️ Architecture & Stack

- **Next.js 14+ App Router** + React + TypeScript
- **Server-first**:
  - Server Components for first paint/SEO
  - **BFF (Route Handlers)**: `/app/api/*` → interact with EasyPost securely
  - **Server Actions**: for label purchase (mutation)
- **UI**: Tailwind + shadcn/ui primitives (Button, Input, Select)
- **States**: loading, error, empty
- **Tests**: 1–2 unit (helpers), 1 component test
- **Deployment**: Vercel

---

## 🧑‍💻 User Flow

1. **Step 1 — Enter Data**

   - From/To address (Name, Street1, City, State, ZIP)
   - Package attributes: weight (oz/lb), dimensions (L×W×H, in)
   - Submit → `POST /api/create-shipment`

2. **Step 2 — Rates**

   - Display USPS rates (service, price, delivery days)
   - User selects one → `POST /api/buy-label`

3. **Step 3 — Label**
   - Display label (PDF in iframe or PNG preview)
   - Button **Print Label** → `window.print()`
   - Show tracking code

---

## ✅ Acceptance Criteria

- [ ] Form to input addresses and package attributes (US only)
- [ ] Address verification via EasyPost
- [ ] Shipment creation + USPS rates displayed
- [ ] Label purchase and display
- [ ] Print option
- [ ] Error/loading/empty states
- [ ] Testing (Unity, Integration and E2E)
- [ ] README with instructions, assumptions, next steps
- [ ] Deploy on Vercel
