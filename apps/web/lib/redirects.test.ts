import { describe, expect, it } from "vitest";
import { httpUrl, safeNextPath } from "./redirects";

describe("safeNextPath", () => {
  it("keeps a path on this site, with its query", () => {
    expect(safeNextPath("/oauth/consent?authorization_id=abc")).toBe(
      "/oauth/consent?authorization_id=abc",
    );
  });

  it.each([
    "//evil.com",
    "/\\evil.com",
    "/\t/evil.com",
    "https://evil.com",
    "javascript:alert(1)",
    "oauth/consent",
    "",
    undefined,
    null,
  ])("refuses %j", (value) => {
    expect(safeNextPath(value)).toBeNull();
  });
});

describe("httpUrl", () => {
  it("keeps https and http (Claude Code listens on localhost)", () => {
    expect(httpUrl("https://claude.ai/api/mcp/auth_callback?code=x")).toBe(
      "https://claude.ai/api/mcp/auth_callback?code=x",
    );
    expect(httpUrl("http://localhost:33418/callback?code=x")).toBe(
      "http://localhost:33418/callback?code=x",
    );
  });

  it.each(["javascript:alert(1)", "data:text/html,x", "/relative", "", 7])(
    "refuses %j",
    (value) => {
      expect(httpUrl(value)).toBeNull();
    },
  );
});
