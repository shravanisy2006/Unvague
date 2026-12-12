# Business-template evaluation — 2026-12-12

30 hand-labelled cases. Pure code (no AI), so the numbers are exact and repeatable.

| Type | Cases | Type detected | Sections right | Needed questions asked | Asked questions needed | Gaps raised before (Round 2) | Gaps raised after |
|---|---|---|---|---|---|---|---|
| Promotion / limited-time campaign | 6 | 100.0% | 100.0% | 100.0% | 100.0% | 0.0% | 90.5% |
| Café / restaurant | 6 | 100.0% | 100.0% | 100.0% | 100.0% | 0.0% | 92.3% |
| School / college / coaching | 6 | 100.0% | 100.0% | 100.0% | 100.0% | 0.0% | 92.1% |
| Shopping / e-commerce | 6 | 100.0% | 96.3% | 100.0% | 81.8% | 0.0% | 93.2% |
| Service business site (clinic, salon, agency) | 6 | 100.0% | 100.0% | 100.0% | 72.7% | 0.0% | 92.9% |
| **All** | 30 | 100.0% | 99.0% | 100.0% | 90.4% | 0.0% | 92.4% |

- *Needed questions asked*: of the template questions the labeller says the client left open, how many we ask (recall).
- *Asked questions needed*: of the template questions we ask, how many the labeller agrees were open (precision).
- *Gaps raised*: business-specific gaps (open template questions + must-have sections never mentioned) that appear in the questions shown to the client (max 3 per case). Round 2 had no templates, so it raised none.

## Failures

### ecommerce-3
> Building an online shop for 80 handmade sarees. Need product listing, cart, and UPI plus cash on delivery at checkout.
- Section products: expected mentioned, got notMentioned
- Section shipping: expected notMentioned, got mentioned
- Asked but already answered: ecommerce-products

### ecommerce-5
> Full e-commerce site for 120 clothing items: Home, Product list, Product page, Cart, Checkout with Razorpay UPI and cards, Returns and refund policy, Shipping across India, Contact us, and Privacy policy.
- Asked but already answered: ecommerce-products

### service-5
> Website for our spa: Home, Services and starting from rates, Booking calendar with time slots, Client reviews, Contact us, and Privacy policy. Serving South Mumbai daily 10am to 8pm.
- Asked but already answered: service-area

### service-6
> Photography studio site chahiye with packages, testimonials, and WhatsApp booking. We cover Pune and Mumbai.
- Asked but already answered: service-pricing, service-area

