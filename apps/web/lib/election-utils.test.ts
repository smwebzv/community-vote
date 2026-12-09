import { describe, expect, it } from "vitest";
import {
  electionPhase,
  resultSections,
  sortElections,
  toResultCandidates,
} from "./election-utils";
import type { Candidate, Election } from "./types";

const NOW = Date.parse("2026-06-15T12:00:00Z");
const iso = (offsetMs: number) => new Date(NOW + offsetMs).toISOString();
const HOUR = 3_600_000;

const votes = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    id: `v${i}`,
    electionId: "e1",
    candidateId: "c",
  }));

const candidate = (id: string, n: number): Candidate => ({
  id,
  electionId: "e1",
  name: id.toUpperCase(),
  votes: votes(n),
});

const election = (over: Partial<Election> = {}): Election => ({
  id: "e1",
  title: "Cameras",
  description: null,
  status: "LIVE",
  startDate: iso(-HOUR),
  endDate: iso(HOUR),
  candidates: [candidate("yes", 3), candidate("no", 1)],
  hasVoted: false,
  ...over,
});

describe("electionPhase", () => {
  it("is open between start and end", () => {
    expect(electionPhase(election(), NOW)).toBe("open");
  });

  it("is closed once the end date passed, even if the row still says LIVE", () => {
    expect(electionPhase(election({ endDate: iso(-1) }), NOW)).toBe("closed");
  });

  it("is closed when the status says so", () => {
    expect(electionPhase(election({ status: "CLOSED" }), NOW)).toBe("closed");
  });

  it("is upcoming while still a draft", () => {
    expect(electionPhase(election({ status: "DRAFT" }), NOW)).toBe("upcoming");
  });

  it("is upcoming when LIVE but the start is in the future", () => {
    expect(electionPhase(election({ startDate: iso(HOUR) }), NOW)).toBe("upcoming");
  });
});

describe("toResultCandidates", () => {
  it("counts votes and rounds the percentage", () => {
    const { totalVotes, candidates } = toResultCandidates(election());
    expect(totalVotes).toBe(4);
    expect(candidates.map((c) => [c.id, c.voteCount, c.percentage])).toEqual([
      ["yes", 3, 75],
      ["no", 1, 25],
    ]);
  });

  it("shows 0% for everyone when nobody voted", () => {
    const { totalVotes, candidates } = toResultCandidates(
      election({ candidates: [candidate("yes", 0), candidate("no", 0)] }),
    );
    expect(totalVotes).toBe(0);
    expect(candidates.every((c) => c.percentage === 0)).toBe(true);
  });
});

describe("resultSections", () => {
  it("is one block for a ballot with no questions", () => {
    const sections = resultSections(election());
    expect(sections).toHaveLength(1);
    expect(sections[0].title).toBe("Cameras");
  });

  it("is one block per question when there are several", () => {
    const sections = resultSections(
      election({
        questions: [
          { id: "q1", title: "Install?", candidates: [candidate("yes", 2)] },
          { id: "q2", title: "Where?", candidates: [candidate("a", 5)] },
        ],
      }),
    );
    expect(sections.map((s) => [s.title, s.totalVotes])).toEqual([
      ["Install?", 2],
      ["Where?", 5],
    ]);
  });
});

describe("sortElections", () => {
  it("puts live first, then drafts, then closed, newest first inside a group", () => {
    const sorted = sortElections([
      election({ id: "closed", status: "CLOSED" }),
      election({ id: "draft", status: "DRAFT" }),
      election({ id: "old-live", startDate: iso(-5 * HOUR) }),
      election({ id: "new-live", startDate: iso(-HOUR) }),
    ]);
    expect(sorted.map((e) => e.id)).toEqual(["new-live", "old-live", "draft", "closed"]);
  });

  it("does not change the list it was given", () => {
    const list = [election({ id: "a", status: "CLOSED" }), election({ id: "b" })];
    sortElections(list);
    expect(list.map((e) => e.id)).toEqual(["a", "b"]);
  });
});
