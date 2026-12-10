import { afterEach, describe, expect, it, vi } from "vitest";
import { askVoteChat } from "@/app/actions/election/chat/actions";
import { uiEn } from "@/lib/i18n/ui";

vi.mock("@/lib/i18n/locale", () => ({ getRequestLocale: async () => "en" }));
vi.mock("next/headers", () => ({ cookies: async () => new Map() }));

const api = (body: unknown, status = 201) => {
  const fetch = vi.fn().mockResolvedValue(Response.json(body, { status }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
};
const say = (text: string) => [{ role: "user" as const, text }];

afterEach(() => vi.unstubAllGlobals());

describe("askVoteChat", () => {
  const reply = {
    reply: "For how long?",
    choices: ["1 week"],
    ballot: { questions: [{ title: "Cameras?", answers: ["Yes", "No"] }], days: 3 },
  };

  it("sends the conversation for that community and returns the answer", async () => {
    const fetch = api(reply);
    await expect(askVoteChat("c1", say("cameras"))).resolves.toEqual({ reply });
    const [url, init] = fetch.mock.calls[0];
    expect(url).toMatch(/\/admin\/communities\/c1\/elections\/chat$/);
    expect(JSON.parse(init.body)).toEqual({ messages: say("cameras") });
  });

  it("tells the daily limit from AI not answering", async () => {
    api({ code: "AI_DRAFT_LIMIT" }, 429);
    await expect(askVoteChat("c1", say("x"))).resolves.toEqual({ error: uiEn.aiLimit });
    api({}, 503);
    await expect(askVoteChat("c1", say("x"))).resolves.toEqual({ error: uiEn.aiFailed });
  });

  it("refuses a text the API would refuse, without sending it", async () => {
    const fetch = api(reply);
    await expect(askVoteChat("c1", say("x".repeat(4001)))).resolves.toEqual({
      error: uiEn.aiTooLong,
    });
    expect(fetch).not.toHaveBeenCalled();
  });
});
