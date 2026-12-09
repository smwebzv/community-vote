import { afterEach, describe, expect, it, vi } from "vitest";
import { requestTokenRefresh, revokeSession } from "./session-api";

function respond(status: number, body?: unknown) {
  return vi.fn().mockResolvedValue(
    new Response(body === undefined ? null : JSON.stringify(body), { status }),
  );
}

afterEach(() => vi.unstubAllGlobals());

describe("requestTokenRefresh", () => {
  it("returns the new tokens", async () => {
    vi.stubGlobal("fetch", respond(201, { accessToken: "a2", refreshToken: "r2" }));
    await expect(requestTokenRefresh("r1")).resolves.toEqual({
      ok: true,
      accessToken: "a2",
      refreshToken: "r2",
    });
  });

  it.each([400, 401, 403])("ends the session when the API says %i", async (status) => {
    vi.stubGlobal("fetch", respond(status, { message: "Invalid refresh token" }));
    await expect(requestTokenRefresh("dead")).resolves.toEqual({
      ok: false,
      sessionEnded: true,
    });
  });

  it.each([429, 500, 502, 503])(
    "keeps the session when the API answers %i (outage, rate limit)",
    async (status) => {
      vi.stubGlobal("fetch", respond(status));
      await expect(requestTokenRefresh("r1")).resolves.toEqual({
        ok: false,
        sessionEnded: false,
      });
    },
  );

  it("keeps the session when the API cannot be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    await expect(requestTokenRefresh("r1")).resolves.toEqual({
      ok: false,
      sessionEnded: false,
    });
  });

  it("keeps the session when a proxy answers 200 with an HTML page", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("<html>502</html>", { status: 200 })),
    );
    await expect(requestTokenRefresh("r1")).resolves.toEqual({
      ok: false,
      sessionEnded: false,
    });
  });
});

describe("revokeSession", () => {
  it("posts the access token to /auth/logout", async () => {
    const fetch = respond(204);
    vi.stubGlobal("fetch", fetch);
    await revokeSession("jwt");
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, init] = fetch.mock.calls[0];
    expect(String(url)).toMatch(/\/auth\/logout$/);
    expect(init.headers.Authorization).toBe("Bearer jwt");
  });

  it("does nothing without a token and never throws", async () => {
    const fetch = vi.fn().mockRejectedValue(new Error("down"));
    vi.stubGlobal("fetch", fetch);
    await revokeSession(undefined);
    expect(fetch).not.toHaveBeenCalled();
    await expect(revokeSession("jwt")).resolves.toBeUndefined();
  });
});
