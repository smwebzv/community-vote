// Types the API (apps/api) and the site (apps/web) share.
//
// Types only, on purpose: nothing here exists at run time, so neither app
// needs this package built, and the API's own build leaves it out of dist/.
// The package exports a "types" condition and nothing else, so an import of
// a value from here fails the site's build and the API's tests at once.
// Import with `import type`.
//
// The answers describe the JSON as it arrives: dates are ISO strings. The API
// annotates its handlers with Sendable<...> (wire.ts), which also lets it
// hand over a Date wherever the answer has a string.

export type * from "./values";
export type * from "./errors";
export type * from "./wire";
export type * from "./results";
export type * from "./ballots";
export type * from "./billing";
export type * from "./oauth";
