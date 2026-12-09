/**
 * Catches mistyped e-mail domains ("gnail.com", "hotmial.com", "gmail.con")
 * before sign-up, so the confirmation mail does not go to an address nobody
 * reads. Only ever a suggestion: the person can keep what they typed.
 */

/** Real mail domains that must never be "corrected", even if close to another. */
const KNOWN = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.gr",
  "yahoo.co.uk",
  "yahoo.fr",
  "yahoo.de",
  "yahoo.it",
  "yahoo.es",
  "ymail.com",
  "rocketmail.com",
  "hotmail.com",
  "hotmail.gr",
  "hotmail.co.uk",
  "hotmail.fr",
  "hotmail.de",
  "hotmail.it",
  "hotmail.es",
  "outlook.com",
  "outlook.com.gr",
  "live.com",
  "live.co.uk",
  "windowslive.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "aol.com",
  "protonmail.com",
  "proton.me",
  "pm.me",
  "gmx.com",
  "gmx.net",
  "gmx.de",
  "mail.com",
  "email.com",
  "zoho.com",
  "yandex.com",
  "fastmail.com",
  "tutanota.com",
  "otenet.gr",
  "cytanet.com.cy",
  "primehome.com",
]);

/** Domains we suggest. Most sign-ups use one of these. */
const TARGETS = [
  "gmail.com",
  "yahoo.com",
  "yahoo.gr",
  "hotmail.com",
  "hotmail.gr",
  "outlook.com",
  "live.com",
  "icloud.com",
  "aol.com",
  "protonmail.com",
  "otenet.gr",
  "cytanet.com.cy",
];

/** Providers that only exist at .com, so "gmail.gr" or "gmail.co" is a typo. */
const COM_ONLY = ["gmail", "icloud", "outlook"];

/**
 * Optimal string alignment distance: edits needed to turn `a` into `b`,
 * where swapping two neighbouring letters ("gmial") counts as one edit.
 */
export function editDistance(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const d: number[][] = Array.from({ length: rows }, () =>
    new Array<number>(cols).fill(0),
  );
  for (let i = 0; i < rows; i++) d[i][0] = i;
  for (let j = 0; j < cols; j++) d[0][j] = j;

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

function fixDomain(domain: string): string | null {
  let best: string | null = null;
  let bestDistance = Infinity;
  for (const target of TARGETS) {
    const distance = editDistance(domain, target);
    if (distance < bestDistance) {
      best = target;
      bestDistance = distance;
    }
  }
  // Two slips are still a likely typo on a long domain, not on a short one.
  if (best && bestDistance <= (best.length >= 9 ? 2 : 1)) return best;

  const dot = domain.indexOf(".");
  if (dot > 0) {
    const name = domain.slice(0, dot);
    const brand = COM_ONLY.find(
      (b) => name[0] === b[0] && editDistance(name, b) <= 1,
    );
    if (brand) return `${brand}.com`;
  }
  return null;
}

/**
 * Returns the corrected address when the domain looks like a typo of a
 * popular provider (e.g. "ana@gnail.com" -> "ana@gmail.com"), else null.
 */
export function suggestEmail(input: string): string | null {
  const email = input.trim();
  const at = email.lastIndexOf("@");
  if (at < 1 || at === email.length - 1) return null;

  const local = email.slice(0, at);
  const domain = email.slice(at + 1).toLowerCase();
  if (KNOWN.has(domain)) return null;

  const fixed = fixDomain(domain);
  return fixed && fixed !== domain ? `${local}@${fixed}` : null;
}
