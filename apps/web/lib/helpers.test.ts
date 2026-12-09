import { afterEach, describe, expect, it, vi } from "vitest";
import { detectCountry } from "./country";
import { readWindow, windowErrors } from "./election-dates";
import { readPlanLimit } from "./plan-limit";

describe("readPlanLimit", () => {
  it("flags an upgrade for a PLAN_LIMIT code", () => {
    const limit = readPlanLimit({
      message: { code: "PLAN_LIMIT_ELECTIONS", message: "Too many", plan: "FREE", activeElections: 1 },
    });
    expect(limit).toMatchObject({
      upgrade: true,
      code: "PLAN_LIMIT_ELECTIONS",
      message: "Too many",
      plan: "FREE",
      activeElections: 1,
      votePass: null,
    });
  });

  it("reads the voters, the cap and the vote pass that would cover it", () => {
    const limit = readPlanLimit({
      code: "PLAN_LIMIT_VOTERS",
      message: "Too big",
      plan: "Free",
      voters: 20,
      cap: 15,
      votePass: 50,
    });
    expect(limit).toMatchObject({
      upgrade: true,
      code: "PLAN_LIMIT_VOTERS",
      voters: 20,
      cap: 15,
      votePass: 50,
    });
    expect(readPlanLimit({ code: "PLAN_LIMIT_VOTERS", votePass: 99 }).votePass).toBeNull();
  });

  it("is not an upgrade for any other error", () => {
    expect(readPlanLimit({ code: "SOMETHING", message: "Nope" }).upgrade).toBe(false);
  });

  it("falls back to the given text, then to a default", () => {
    expect(readPlanLimit({}, "fallback").message).toBe("fallback");
    expect(readPlanLimit(null).message).toMatch(/not available/);
  });
});

describe("detectCountry", () => {
  const withHeader = (name: string, value: string) =>
    new Headers({ [name]: value });

  it("reads Vercel and Cloudflare headers, upper-cased", () => {
    expect(detectCountry(withHeader("x-vercel-ip-country", "cy"))).toBe("CY");
    expect(detectCountry(withHeader("cf-ipcountry", "GR"))).toBe("GR");
  });

  it("is unknown for placeholders, junk and no header", () => {
    expect(detectCountry(withHeader("cf-ipcountry", "XX"))).toBeUndefined();
    expect(detectCountry(withHeader("cf-ipcountry", "T1"))).toBeUndefined();
    expect(detectCountry(withHeader("cf-ipcountry", "ZZZ"))).toBeUndefined();
    expect(detectCountry(new Headers())).toBeUndefined();
  });
});

describe("election dates", () => {
  afterEach(() => vi.useRealTimers());

  it("windowErrors accepts a valid window", () => {
    const copy = { invalidStart: "s", invalidEnd: "e", endAfterStart: "order" };
    expect(windowErrors("2026-01-01T00:00:00Z", "2026-01-02T00:00:00Z", copy)).toBeNull();
  });

  it("windowErrors names the field that is wrong", () => {
    const copy = { invalidStart: "s", invalidEnd: "e", endAfterStart: "order" };
    expect(windowErrors("nope", "2026-01-02T00:00:00Z", copy)).toEqual({ startDate: ["s"] });
    expect(windowErrors("2026-01-01T00:00:00Z", "nope", copy)).toEqual({ endDate: ["e"] });
    expect(
      windowErrors("2026-01-02T00:00:00Z", "2026-01-01T00:00:00Z", copy),
    ).toEqual({ endDate: ["order"] });
  });

  it("an election that opens now starts when the server reads it", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-03T10:00:00Z"));
    const form = new FormData();
    form.set("startMode", "now");
    form.set("endDate", "2026-03-04T10:00:00Z");

    expect(readWindow(form)).toEqual({
      startDate: "2026-03-03T10:00:00.000Z",
      endDate: "2026-03-04T10:00:00Z",
    });
  });

  it("the quick form's length is counted from when the server reads it", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-03T10:00:00Z"));
    const form = new FormData();
    form.set("startMode", "now");
    form.set("duration", String(3 * 24 * 3_600_000));

    expect(readWindow(form)).toEqual({
      startDate: "2026-03-03T10:00:00.000Z",
      endDate: "2026-03-06T10:00:00.000Z",
    });
  });

  it("a length is capped at a year", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const form = new FormData();
    form.set("startMode", "now");
    form.set("duration", String(10_000 * 24 * 3_600_000));

    expect(readWindow(form).endDate).toBe("2027-01-01T00:00:00.000Z");
  });

  it("ignores a nonsense length and falls back to the end date", () => {
    const form = new FormData();
    form.set("startMode", "now");
    form.set("duration", "abc");
    form.set("endDate", "2026-05-02T08:00:00Z");

    expect(readWindow(form).endDate).toBe("2026-05-02T08:00:00Z");
  });

  it("a scheduled election ignores the length", () => {
    const form = new FormData();
    form.set("startMode", "later");
    form.set("startDate", "2026-05-01T08:00:00Z");
    form.set("endDate", "2026-05-02T08:00:00Z");
    form.set("duration", "86400000");

    expect(readWindow(form).endDate).toBe("2026-05-02T08:00:00Z");
  });

  it("a scheduled election keeps the start it was given", () => {
    const form = new FormData();
    form.set("startDate", "2026-05-01T08:00:00Z");
    form.set("endDate", "2026-05-02T08:00:00Z");

    expect(readWindow(form).startDate).toBe("2026-05-01T08:00:00Z");
  });
});
