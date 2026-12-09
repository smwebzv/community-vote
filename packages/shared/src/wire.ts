/**
 * What the API may hand to JSON for an answer of type T. JSON sends a Date as
 * its ISO string, so wherever T has a plain string the API may give a Date.
 * Union members like "DRAFT" stay exact.
 *
 *   @Get(':token') get(...): Promise<Sendable<PublicResults>>
 */
export type Sendable<T> = T extends string
  ? string extends T
    ? string | Date
    : T
  : T extends readonly (infer U)[]
    ? Sendable<U>[]
    : T extends object
      ? { [K in keyof T]: Sendable<T[K]> }
      : T;
