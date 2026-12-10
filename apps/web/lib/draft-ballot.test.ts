import { afterEach, describe, expect, it, vi } from "vitest";
import { draftBallot } from "@/app/actions/election/draft/actions";
import { uiEn } from "@/lib/i18n/ui";

vi.mock("@/lib/i18n/locale", () => ({ getRequestLocale: async () => "en" }));
vi.mock("next/headers", () => ({ cookies: async () => new Map() }));

const api = (body: unknown, status = 201) => {
  const fetch = vi.fn().mockResolvedValue(Response.json(body, { status }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
};

afterEach(() => vi.unstubAllGlobals());

describe("draftBallot", () => {
  const draft = { questions: [{ title: "Cameras?", answers: ["Yes", "No"] }], days: 7 };

  it("sends the description for that community and returns the draft", async () => {
    const fetch = api(draft);
    await expect(draftBallot("c1", "cameras")).resolves.toEqual({ draft });
    const [url, init] = fetch.mock.calls[0];
    expect(url).toMatch(/\/admin\/communities\/c1\/elections\/draft$/);
    expect(JSON.parse(init.body)).toEqual({ description: "cameras" });
  });

  it("says when there was nothing to vote on", async () => {
    api({ questions: [], days: null });
    await expect(draftBallot("c1", "hi")).resolves.toEqual({ error: uiEn.aiNothing });
  });

  it("tells the daily limit from AI being unavailable", async () => {
    api({ code: "AI_DRAFT_LIMIT" }, 429);
    await expect(draftBallot("c1", "x")).resolves.toEqual({ error: uiEn.aiLimit });
    api({}, 503);
    await expect(draftBallot("c1", "x")).resolves.toEqual({ error: uiEn.aiFailed });
  });

  it("refuses a text the API would refuse, without sending it", async () => {
    const fetch = api(draft);
    await expect(draftBallot("c1", "x".repeat(4001))).resolves.toEqual({
      error: uiEn.aiTooLong,
    });
    expect(fetch).not.toHaveBeenCalled();
  });
});
