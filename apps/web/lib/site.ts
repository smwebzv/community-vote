export const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
  "https://communityvote.app";

export const SITE_NAME = "Community Vote";

export const SITE_DESCRIPTION =
  "Run official community votes for buildings, HOAs, and member groups — approved members, one person one vote, secret ballots, sealed results.";

export const CONTACT_EMAIL = "support@communityvote.app";

/** Shown on the legal pages. Update when you change a policy. */
export const LEGAL_UPDATED = "11 December 2026";
