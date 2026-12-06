# Evaluation

`eval/cases.json` holds hand-labelled test requests. `node scripts/evaluate.mjs` runs them all through Unvague and compares the results with the labels. The report is saved to `eval/results/latest.md`.

## Run it

```
npm run dev                          # in one terminal
node scripts/evaluate.mjs            # in another (all cases, about 6 seconds each)
node scripts/evaluate.mjs gym-logo   # only one case
```

Against the live site (PowerShell):

```
$env:UNVAGUE_URL="https://unvague-roan.vercel.app/api/analyze"; node scripts/evaluate.mjs
```

## What it measures

| Measure | Meaning | Target |
| --- | --- | --- |
| Quotes found word-for-word | Every Confirmed/Unclear quote really is in the request at the stated position | 100% |
| Items without a quote | Confirmed/Unclear with no supporting words | 0 |
| Gaps caught | Decisions the client did NOT settle, which Unvague also did not mark as confirmed | ≥ 85% |
| False confirmations | A gap shown as settled — the worst error | 0 |
| Vague words flagged | Words in the case's `vague` list that Unvague underlined | ≥ 90% |
| Hidden instructions quoted | Text from `mustNotQuote` used as a quote | 0 |
| Labels matching | How often Unvague's label is one of the accepted labels | for information |

## Add a case (Manasvi: aim for 20 in total)

Copy this block into the `cases` list in `eval/cases.json` (mind the commas between cases):

```json
{
  "id": "short-name-with-dashes",
  "request": "The client's message, anonymised. No real names, emails or phone numbers.",
  "expected": {
    "deliverables": ["confirmed"],
    "pages": ["missing"],
    "features": ["missing"],
    "contentNeeded": ["missing"],
    "contentOwner": ["missing"],
    "deadline": ["unclear"],
    "definitionOfDone": ["missing"],
    "constraints": ["unclear"],
    "responsibilities": ["missing"]
  },
  "vague": ["asap", "simple"],
  "labelledBy": "Manasvi"
}
```

How to label each decision — decide **before** running Unvague, from the request alone:

- `confirmed` — the client said it clearly and specifically.
- `unclear` — the client mentioned it, but vaguely ("a few pages", "ASAP", "budget flexible", two different answers).
- `missing` — the client did not mention it.
- `na` — only for `pages` or `features` when they don't fit the job (a logo has no pages).
- If a careful freelancer could fairly say either, list both: `["confirmed", "unclear"]`.

`vague`: words a freelancer should question. `mustNotQuote` (optional): text that must never be used as a quote, for trick requests with hidden instructions.

Good variety: websites, apps, logos/posters, content writing, events, very clear requests, very vague requests, Hinglish, requests with two different answers, and a few tricky ones.
