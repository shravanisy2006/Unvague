// Event dates vs due dates — pure code, no AI.
// "Our webinar is on 20 Feb" gives the date of an event, not the date the work
// is due (that might be a week earlier). When a deadline quote sits in the same
// sentence as an event word, the deadline is not treated as settled.

const EVENT_WORDS =
  /\b(webinar|event|wedding|conference|fest|festival|seminar|workshop|meet-?up|exhibition|expo|ceremony|party|inauguration|opening|concert|summit|hackathon|celebration|anniversary|birthday|reunion|tournament|match|show)\b/i;

/** The sentence (or line) of `text` that contains the range start..end. */
function sentenceAround(text: string, start: number, end: number): string {
  const before = text.slice(0, start);
  const from = Math.max(before.lastIndexOf("."), before.lastIndexOf("!"), before.lastIndexOf("?"), before.lastIndexOf("\n")) + 1;
  const rest = text.slice(end);
  const stop = rest.search(/[.!?\n]/);
  return text.slice(from, stop === -1 ? text.length : end + stop);
}

/** The event word near a deadline quote, or null if the date looks like a plain due date. */
export function eventWordNear(text: string, start: number, end: number): string | null {
  // "by 10 Feb", "deadline 20 Dec", "before the 5th": the client is naming the due date.
  if (/\b(deadline|due|by|before|latest|later than|until|till|ready)\b/i.test(text.slice(start, end))) return null;
  const match = EVENT_WORDS.exec(sentenceAround(text, start, end));
  return match ? match[1].toLowerCase() : null;
}
