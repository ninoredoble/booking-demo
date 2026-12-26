// Reads what a guest types. No page code in here, so test/guest.mjs can run it on its own.
export type Read = { value: string } | { problem: string };

export function readName(typed: string): Read {
  const value = typed.trim().replace(/\s+/g, ' ');
  return /\p{L}/u.test(value) ? { value } : { problem: 'Add your name' };
}

const digits = (n: number) => `${n} ${n === 1 ? 'digit' : 'digits'}`;
/** Mobile numbers the way people write them here: 0917…, 917…, 63 917…, +63 917…, with spaces, dots or dashes. Numbers from abroad need the +.
    What is wrong always fits on one line, so the card never moves under a finger. */
export function readPhone(typed: string): Read {
  const t = typed.trim();
  if (!t) return { problem: 'Add a number the owner can text.' };
  if (/[^\d\s()+.\-–]/.test(t) || t.lastIndexOf('+') > 0) return { problem: 'Use one number, with digits only.' };
  let d = t.replace(/\D/g, ''); const abroad = t[0] === '+' || d.startsWith('00'); if (d.startsWith('00')) d = d.slice(2);
  if (abroad && !d.startsWith('63')) return d.length >= 8 && d.length <= 15 ? { value: '+' + d } : { problem: 'After the +, it needs 8 to 15 digits.' };
  if (d.startsWith('63') && (abroad || d.length > 10)) d = d.slice(2);
  d = d.replace(/^0/, '');
  // Mobile numbers start with 09, and a few with 081 or 089. Anything else is a landline or from abroad.
  if (!/^(9|8[19])/.test(d)) return { problem: 'Start with 09, or + if it is from abroad.' };
  if (d.length !== 10) return { problem: `${digits(Math.abs(10 - d.length))} ${d.length < 10 ? 'missing' : 'too many'}. It needs 11 in all.` };
  return { value: `0${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` };
}
