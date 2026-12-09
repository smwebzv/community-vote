import { describe, expect, it } from "vitest";
import { deleteRefusal } from "./account-refusal";

describe("deleteRefusal", () => {
  it("reads a wrong confirmation email", () => {
    expect(deleteRefusal(400, { message: "x" })).toEqual({ reason: "mismatch" });
  });

  it("sends the user to Billing for a running subscription", () => {
    expect(
      deleteRefusal(409, { code: "ACCOUNT_DELETE_SUBSCRIPTION" }),
    ).toEqual({ reason: "subscription" });
  });

  it("names the community that would be left without an admin", () => {
    expect(
      deleteRefusal(409, {
        code: "ACCOUNT_DELETE_SOLE_ADMIN",
        communityId: "c1",
        communityTitle: "Home",
      }),
    ).toEqual({ reason: "admin", communityId: "c1", communityTitle: "Home" });
  });

  it("never builds a link from an id that is not a plain id", () => {
    expect(
      deleteRefusal(409, {
        code: "ACCOUNT_DELETE_SOLE_ADMIN",
        communityId: "../billing",
      }).communityId,
    ).toBeUndefined();
  });

  it("falls back to a generic failure", () => {
    expect(deleteRefusal(502, "<html>")).toEqual({ reason: "failed" });
    expect(deleteRefusal(500, null)).toEqual({ reason: "failed" });
  });
});
