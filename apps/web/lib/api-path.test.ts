import { describe, expect, it } from "vitest";
import { apiPath, isSafeId, UnsafeIdError } from "./api-path";

describe("apiPath", () => {
  it("builds a path from real ids (cuid and uuid)", () => {
    expect(apiPath`/community/${"clx9k2m3p0000abcd1234efgh"}/join`).toBe(
      "/community/clx9k2m3p0000abcd1234efgh/join",
    );
    expect(
      apiPath`/elections/${"c1"}/${"3f6c2a1e-9b7d-4c2a-8e1f-0a1b2c3d4e5f"}`,
    ).toBe("/elections/c1/3f6c2a1e-9b7d-4c2a-8e1f-0a1b2c3d4e5f");
  });

  it.each([
    "../billing/cancel?",
    "..",
    ".",
    "%2e%2e",
    "..%2Fbilling%2Fcancel%3F",
    "c1/../../billing/cancel",
    "c1?x=1",
    "c1#frag",
    "",
    " c1",
    "a".repeat(65),
  ])("refuses %j", (bad) => {
    expect(() => apiPath`/community/${bad}/join`).toThrow(UnsafeIdError);
  });

  it("refuses non-strings", () => {
    expect(() => apiPath`/community/${undefined}/join`).toThrow(UnsafeIdError);
    expect(() => apiPath`/community/${null}/join`).toThrow(UnsafeIdError);
  });

  it("leaves a path without values alone", () => {
    expect(apiPath`/community/me/pending`).toBe("/community/me/pending");
  });
});

describe("isSafeId", () => {
  it("accepts ids and rejects anything with path characters", () => {
    expect(isSafeId("abc_DEF-123")).toBe(true);
    expect(isSafeId("a/b")).toBe(false);
    expect(isSafeId(42)).toBe(false);
  });
});
