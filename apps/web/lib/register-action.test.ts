import { afterEach, describe, expect, it, vi } from "vitest";
import { registerUser } from "@/app/actions/user/register/actions";

vi.mock("@/lib/i18n/locale", () => ({ getRequestLocale: async () => "en" }));
vi.mock("next/headers", () => ({ cookies: async () => new Map() }));

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, value);
  return data;
};

const founder = {
  name: "Ana Test",
  email: "ana@example.com",
  password: "long-enough",
  communityType: "new",
  communityTitle: "Building A",
  locale: "en",
};

afterEach(() => vi.unstubAllGlobals());

describe("registerUser", () => {
  it("says where the confirmation mail went once the account exists", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 201 })));
    await expect(registerUser({}, form(founder))).resolves.toEqual({
      registeredEmail: "ana@example.com",
    });
  });

  it("keeps the form, with the error, when the API refuses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "User already exists" }), { status: 409 }),
      ),
    );
    const state = await registerUser({}, form(founder));
    expect(state.registeredEmail).toBeUndefined();
    expect(state.errors?.email).toEqual(["User already exists"]);
    expect(state.fields?.email).toBe("ana@example.com");
  });
});
