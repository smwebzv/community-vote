import { describe, expect, it } from "vitest";
import { switchHref } from "./community-switch";

const admin = { id: "b", title: "B", isAdmin: true };

describe("switchHref", () => {
  it("keeps the section of the workspace", () => {
    expect(switchHref(admin, "/admin/a/timeline")).toBe("/admin/b/timeline");
    expect(switchHref(admin, "/admin/a/users")).toBe("/admin/b/users");
  });

  it("goes from one election to the other community's list", () => {
    expect(switchHref(admin, "/admin/a/elections/e1/results")).toBe(
      "/admin/b/elections",
    );
  });

  it("falls back to the overview", () => {
    expect(switchHref(admin, "/admin/a")).toBe("/admin/b/dashboard");
  });

  it("leads a plain member to the member page", () => {
    expect(
      switchHref({ ...admin, isAdmin: false }, "/admin/a/users"),
    ).toBe("/community/b");
  });
});
