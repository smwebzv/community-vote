import { describe, expect, it } from "vitest";
import { adClickCookie, campaignParams, withCampaign } from "./campaign";

describe("adClickCookie", () => {
  const now = Date.UTC(2026, 10, 25, 12, 0, 0);

  it("writes the gclid the way gtag does, for the whole site", () => {
    expect(
      adClickCookie("Cj0KCQiA_abc-123", now, "communityvote.app", true),
    ).toBe(
      `_gcl_aw=GCL.${now / 1000}.Cj0KCQiA_abc-123; max-age=7776000; path=/; domain=communityvote.app; secure`,
    );
  });

  it("leaves out the domain on localhost", () => {
    expect(adClickCookie("Cj0KCQiA_abc-123", now, "localhost", false)).toBe(
      `_gcl_aw=GCL.${now / 1000}.Cj0KCQiA_abc-123; max-age=7776000; path=/`,
    );
  });

  it.each(["short", "has space here!", "a;b=c; domain=evil.com", "x".repeat(201)])(
    "refuses a value that is not a gclid: %j",
    (bad) => {
      expect(adClickCookie(bad, now, "communityvote.app", true)).toBeNull();
    },
  );
});

describe("campaignParams", () => {
  it("keeps ad-click and utm parameters only", () => {
    const kept = campaignParams(
      "?gclid=abc&utm_source=google&utm_campaign=hoa&communityId=x&email=a@b.com",
    );
    expect(kept.toString()).toBe("gclid=abc&utm_source=google&utm_campaign=hoa");
  });

  it("is empty for a normal visit", () => {
    expect(campaignParams("").toString()).toBe("");
    expect(campaignParams("?registered=1").toString()).toBe("");
  });
});

describe("withCampaign", () => {
  it("carries the landing gclid to the page where consent was given", () => {
    expect(
      withCampaign(
        "https://communityvote.app/pricing",
        "?gclid=Cj0KCQ&utm_source=google",
      ),
    ).toBe("https://communityvote.app/pricing?gclid=Cj0KCQ&utm_source=google");
  });

  it("keeps the page's own query and never overwrites it", () => {
    expect(
      withCampaign(
        "https://communityvote.app/register?communityId=c1&utm_source=newsletter",
        "?utm_source=google&gclid=g1",
      ),
    ).toBe(
      "https://communityvote.app/register?communityId=c1&utm_source=newsletter&gclid=g1",
    );
  });

  it("returns the address untouched when the visit did not come from a campaign", () => {
    const href = "https://communityvote.app/pricing?x=1";
    expect(withCampaign(href, "")).toBe(href);
    expect(withCampaign(href, "?registered=1")).toBe(href);
  });

  it("never copies other landing parameters (could be private)", () => {
    expect(
      withCampaign("https://communityvote.app/", "?token=secret&gclid=g1"),
    ).toBe("https://communityvote.app/?gclid=g1");
  });
});
