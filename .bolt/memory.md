# Project memory

## Product intent & audience

- Hotel menu ordering system: guests/staff place orders for dine-in (by table) and takeaway, with an order-placement dashboard.
- Currency is Indian INR; payments via UPI QR code scanning.
- Dashboard must be usable by people with zero prior training — a "creative and interactive" board anyone can understand.
- Printable/downloadable bill & receipt for completed (and cancelled) orders via a "Bill / Receipt" button on order history cards.
- Staff can mark menu items sold out/available from the dashboard; sold-out dishes are hidden instantly from the guest menu.
- Demo/discovery path added: a "Try UPI payment (demo QR)" button on the guest page header opens the UPI popup without placing an order first.

## Brand personality & voice

- Professional and service-oriented like real hotel billing software, but friendly and jargon-free: plain-language labels ("Food is Ready", "Handed Over - Done"), everyday words, no restaurant jargon.
- Visual identity: warm "Indian restaurant" feel — deep spice-brown headers, saffron and herb-green accents, cream backgrounds, elegant serif headings paired with clean sans-serif body.

## Visual design & UX direction

- Dashboard is a visual "kitchen whiteboard" with three status columns: New Orders (bell), In the Kitchen (cooking pan), Ready to Serve (green tick); each column has a tinted header. Order cards move via one big button per stage.
- Color-coded action buttons: blue (Start Cooking) → amber (Food is Ready) → green (Handed Over - Done). New cards glow blue.
- Money overview as four big tiles: awaiting acceptance, in kitchen, money collected (green), still to collect (red). Pending payment surfaces as a red "tap when received" button per order card.
- Built-in "How it works" help button with step-by-step plain-language instructions.
- Friendly details: quantity chips, highlighted customer notes, relative timestamps, "Most ordered" top-3 strip.
- Filters for Table orders / Takeaway / All. UPI settings panel retained.
- Menu availability panel below money tiles: tappable dish cards toggling green "Available" / red "Sold out" badges, with search bar and counters. Tap-only, no forms or confirmations.
- Guest menu: hero header with hotel name and cuisine highlights plus colorful accent stripe; dish photo cards with real food photography, floating price badge, veg/non-veg markers; cards lift and photos zoom on hover; pill-style category bar; smooth quantity selectors; friendly empty-search state.
- Checkout drawer: soft cream backdrop, rounded card inputs, segmented Dine-in / Takeaway switch, clearer payment choice with prominent CTA.
- UPI payment popup: large total display, QR on warm gradient panel, UPI ID copy button.
- Demo payment mode: orange "Demo mode — fake QR, no real payment" badge, sample QR (`demohotel@upi`) and sample order; a "Simulate scan & pay" button walks scanning → paying → green "Payment received!" confirmation. Demo mode writes nothing to the database.
- Receipt printout deliberately plain (monospace, black on white) mimicking an Indian restaurant bill; print via `window.print()` with print-only CSS for thermal or A4/PDF.

## Decisions, constraints & rationale

- Status-column board + single-action buttons chosen over tables/forms for self-explanatory use by non-technical staff.
- Availability toggles persist immediately with optimistic UI that reverts on save failure so the board never lies.
- Full UI redesign applied site-wide while preserving all existing features and flows: board layout, availability toggles, receipt printing, UPI settings/payment unchanged.
- PDF saving delegated to browser print dialog ("Save as PDF") — no PDF library; deps lean (lucide-react only, Tailwind styling).
- GST split as CGST/SGST per Indian tax invoice conventions; bill numbers generated per receipt.
- Demo UPI flow is clearly labeled as fake and isolated: no DB writes, real orders still use the hotel's actual UPI ID; completing demo payment on a real order marks it genuinely paid as before.

## Open questions & assumptions

- No sound plays on new orders yet; a chime was offered — awaiting response.
- GSTIN on receipts is a placeholder — need the real value or removal.
- GST rate assumed (typical Indian restaurant rates); confirm exact percentage(s).
- Cancellation receipts assumed needed — confirm behavior.
- Unknown if receipts need a hotel logo, footer terms, or duplicate/station copy markings.
- Confirm whether sold-out items should reappear automatically (e.g., daily reset) or stay sold out until manually re-enabled.
- Demo QR uses a placeholder UPI ID — confirm the real hotel UPI ID and whether demo mode should remain permanently visible in production or be hidden/toggleable.