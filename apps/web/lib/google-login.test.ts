import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as start } from "@/app/auth/google/route";
import { GET as callback } from "@/app/auth/google/callback/route";

const { jar } = vi.hoisted(() => ({ jar: new Map<string, string>() }));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
    set: (name: string, value: string) => jar.set(name, value),
    delete: (which: string | { name: string }) =>
      jar.delete(typeof which === "string" ? which : which.name),
  }),
}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`to ${to}`);
  },
}));
vi.mock("@/lib/i18n/locale", () => ({ getRequestLocale: async () => "en" }));
vi.mock("@/app/actions/user/locale/actions", () => ({ applyUserLocale: vi.fn() }));

const visit = (path: string) => new NextRequest(`https://site.test${path}`);
const api = vi.fn();
const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

beforeEach(() => {
  jar.clear();
  api.mockReset();
  vi.stubGlobal("fetch", api);
  vi.stubEnv("NEXT_PUBLIC_API_URL", "https://api.test");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("continue with Google", () => {
  it("goes to Google and remembers the invite, but never an outside address", async () => {
    api.mockResolvedValue(ok({ url: "https://google.test/go", nonce: "n1" }));
    await expect(
      start(visit("/auth/google?communityId=c1&next=//evil.com")),
    ).rejects.toThrow("to https://google.test/go");
    expect(JSON.parse(jar.get("google_login")!)).toEqual({
      communityId: "c1",
      next: null,
      nonce: "n1",
    });
  });

  it("falls back to the login form when the API has no Google settings", async () => {
    api.mockResolvedValue(new Response("{}", { status: 503 }));
    await expect(start(visit("/auth/google?communityId=c1"))).rejects.toThrow(
      "to /login?communityId=c1&google=failed",
    );
  });

  it("signs in, asks to join the invited community and goes where they were going", async () => {
    jar.set("google_login", JSON.stringify({ communityId: "c1", next: "/oauth/consent?authorization_id=a1", nonce: "n1" }));
    api.mockImplementation(async () =>
      ok({ accessToken: "a1", refreshToken: "r1", user: { id: "u1", locale: "en" } }),
    );
    await expect(
      callback(visit("/auth/google/callback?code=code1&state=s1")),
    ).rejects.toThrow("to /oauth/consent?authorization_id=a1");

    expect(JSON.parse(api.mock.calls[0][1].body)).toEqual({
      code: "code1",
      state: "s1",
      nonce: "n1",
      locale: "en",
    });
    expect(api.mock.calls[1][0]).toBe("https://api.test/community/c1/join");
    expect(jar.get("access_token")).toBe("a1");
    expect(jar.has("google_login")).toBe(false);
  });

  it("a refused sign-in leaves no session and keeps the invite", async () => {
    jar.set("google_login", JSON.stringify({ communityId: "c1", next: null, nonce: "n1" }));
    api.mockResolvedValue(new Response("{}", { status: 401 }));
    await expect(
      callback(visit("/auth/google/callback?code=x&state=y")),
    ).rejects.toThrow("to /login?communityId=c1&google=failed");
    expect(jar.size).toBe(0);
  });

  it("Cancel at Google is not shown as an error", async () => {
    await expect(
      callback(visit("/auth/google/callback?error=access_denied&state=y")),
    ).rejects.toThrow(/^to \/login$/);
    expect(api).not.toHaveBeenCalled();
  });
});
