// Contact-detail masking (task 4) — pure code, runs in the browser BEFORE
// the text is sent to the AI. Replaces email addresses and phone numbers with
// placeholders. Budgets, dates and small numbers are left alone.

export interface MaskResult {
  text: string; // the masked text (this is what gets analysed and shown)
  emails: number; // how many emails were hidden
  phones: number; // how many phone numbers were hidden
}

export const EMAIL_PLACEHOLDER = "[email hidden]";
export const PHONE_PLACEHOLDER = "[phone hidden]";

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;

// A phone number: optional +country code, then 10–13 digits that may be split
// by spaces, dashes, dots or brackets. Needs at least 10 digits in total, so
// "20,000", "5000 rupees" or "15/01/2027" are never treated as phones.
const PHONE = /(?<![\w+])(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{2,5}\)?[\s.-]?){2,5}\d{2,5}(?!\w)/g;

function digitCount(s: string): number {
  return (s.match(/\d/g) ?? []).length;
}

export function maskContactDetails(input: string): MaskResult {
  let emails = 0;
  let phones = 0;
  const withoutEmails = input.replace(EMAIL, () => {
    emails += 1;
    return EMAIL_PLACEHOLDER;
  });
  const text = withoutEmails.replace(PHONE, (match) => {
    const digits = digitCount(match);
    if (digits < 10 || digits > 13) return match; // not a phone number
    phones += 1;
    return PHONE_PLACEHOLDER;
  });
  return { text, emails, phones };
}
