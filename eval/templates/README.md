# Business-template evaluation: how to write the 30 cases

**Who:** Person B (Manasvi), working independently. Write and label every case
*before* looking at what the code outputs, and never change a label after
running it. If a label was genuinely wrong, add a note saying so; don't
quietly edit it.

**How many:** 30 cases, **6 per type**: `campaign`, `cafe`, `school`,
`ecommerce`, `service`.

**Mix inside each type of 6:** 2 short and vague, 2 medium with some details, 1
detailed, and 1 tricky (Hinglish, a typo, or words from another type, such as a
café that also sells online).

## Format (one object per case in `cases.json`)

```json
{
  "id": "cafe-2",
  "type": "cafe",
  "request": "Hi, need a site for my bakery in Kothrud. Show the menu and our timings. Can you finish by 20 Jan?",
  "sections": {
    "home": "notMentioned",
    "menu": "mentioned",
    "location": "mentioned",
    "contact": "notMentioned",
    "privacy": "notMentioned"
  },
  "shouldAsk": ["cafe-ordering", "cafe-menu-content", "cafe-photos"],
  "labelledBy": "Manasvi",
  "note": "Timings count as location and hours."
}
```

- **`type`**: the business type a careful person would pick.
- **`sections`**: label **every** must-have section of that type. Use
  `mentioned` only if the client clearly talks about it (a page, a feature or
  the information); otherwise `notMentioned`. The section ids are in
  `src/data/templates.ts` (`mustHaveSections`).
- **`shouldAsk`**: the ids of that type's template questions (`questions` in
  `src/data/templates.ts`) the client has **not** already answered. If the
  message already says "UPI and cash on delivery", leave out
  `ecommerce-payment`.
- **Messages must be fictional.** No real names, phone numbers or emails.

## Run it

```
npm run eval:templates
```

It prints the scores per type and writes `eval/results/templates-<date>.md`,
which includes every failure.
