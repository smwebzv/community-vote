import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/billing/portal/route";

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => ({ value: "token" }) }),
}));

const press = async (fields: Record<string, string>) => {
  const res = await POST(
    new Request("https://site.test/billing/portal", {
      method: "POST",
      body: new URLSearchParams(fields),
    }),
  );
  return res.headers.get("location");
};

describe("manage billing, when Paddle is unavailable", () => {
  beforeEach(() =>
    vi.stubGlobal("fetch", async () => new Response("{}", { status: 503 })),
  );
  afterEach(() => vi.unstubAllGlobals());

  it("goes back to the page the button was on", async () => {
    expect(await press({ community: "c1" })).toBe(
      "https://site.test/admin/c1/billing?portal=unavailable",
    );
    expect(await press({})).toBe("https://site.test/billing?portal=unavailable");
  });

  it("ignores anything that is not a plain id", async () => {
    expect(await press({ community: "../..//evil.test" })).toBe(
      "https://site.test/billing?portal=unavailable",
    );
  });
});
