import { describe, expect, it } from "vitest";
import { closingLine, leader } from "./election-record";
import { recordCopy } from "./i18n/record";
import type { ElectionRecord } from "./types";

const copy = recordCopy("en");

function record(
  events: ElectionRecord["events"],
  closedAt: string | null = "2026-08-01T16:00:00.000Z",
): ElectionRecord {
  return {
    community: { id: "c1", title: "Building A" },
    election: {
      id: "e1",
      title: "Yard",
      description: null,
      startDate: "2026-07-25T07:00:00.000Z",
      endDate: "2026-08-01T16:00:00.000Z",
      createdAt: "2026-07-24T09:00:00.000Z",
      closedAt,
    },
    questions: [],
    eligibleAtClose: true,
    resultsToken: null,
    events,
    generatedAt: "2026-08-01T16:05:00.000Z",
  };
}

const closedEvent = (createdAt: string) => ({
  id: "l2",
  action: "election.closed",
  actor: "Maria",
  createdAt,
});

describe("closingLine", () => {
  it("says it closed on schedule when no admin closed it", () => {
    expect(closingLine(record([]), copy)).toBe(
      "Closed automatically at the scheduled end",
    );
  });

  it("names the admin who closed it before the end date", () => {
    expect(
      closingLine(
        record(
          [closedEvent("2026-07-30T10:00:00.000Z")],
          "2026-07-30T10:00:00.000Z",
        ),
        copy,
      ),
    ).toBe("Closed early by Maria");
  });

  it("does not call it early when the admin closed it at the end", () => {
    expect(
      closingLine(record([closedEvent("2026-08-01T16:00:30.000Z")], null), copy),
    ).toBe("Closed by Maria");
  });
});

describe("leader", () => {
  const option = (id: string, voteCount: number) => ({
    id,
    name: id,
    voteCount,
    percentage: 0,
  });

  it("is the option with the most votes", () => {
    expect(leader([option("a", 7), option("b", 3)])).toBe("a");
  });

  it("is nobody on a tie or when nobody voted", () => {
    expect(leader([option("a", 4), option("b", 4)])).toBeNull();
    expect(leader([option("a", 0), option("b", 0)])).toBeNull();
    expect(leader([])).toBeNull();
  });
});
