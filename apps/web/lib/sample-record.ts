import type { Locale } from "@/lib/i18n/config";
import type { ElectionRecord } from "@/lib/types";

/**
 * Made-up data for the public sample record. It matches the closed vote in
 * the landing page's admin preview (Building A, yard company, 12 votes).
 */
export function sampleRecord(locale: Locale): ElectionRecord {
  const el = locale === "el";
  return {
    community: {
      id: "sample",
      title: el ? "Κάτοικοι Κτιρίου Α" : "Building A Residents",
    },
    election: {
      id: "cm9sample0yard0renovation01",
      title: el
        ? "Επιλογή εταιρείας για την αυλή"
        : "Choose a company for the yard renovation",
      description: el
        ? "Τρεις προσφορές για την ανακαίνιση της αυλής, όπως συζητήθηκαν στη συνέλευση της 20ής Ιουλίου."
        : "Three quotes for the yard renovation, as discussed at the 20 July residents' meeting.",
      startDate: "2026-07-25T07:00:00.000Z",
      endDate: "2026-08-01T16:00:00.000Z",
      createdAt: "2026-07-24T09:12:00.000Z",
      closedAt: "2026-08-01T16:00:00.000Z",
    },
    questions: [
      {
        id: "q1",
        title: el
          ? "Επιλογή εταιρείας για την αυλή"
          : "Choose a company for the yard renovation",
        totalVotes: 12,
        candidates: [
          { id: "a", name: "GreenScape Ltd", voteCount: 7, percentage: 58.33 },
          { id: "b", name: "Yard & Co", voteCount: 3, percentage: 25 },
          { id: "c", name: "City Gardens", voteCount: 2, percentage: 16.67 },
        ],
      },
    ],
    turnout: { eligible: 14, voted: 12, percent: 86 },
    eligibleAtClose: true,
    resultsToken: null,
    events: [
      {
        id: "l1",
        action: "election.created",
        actor: "Maria K.",
        createdAt: "2026-07-24T09:12:00.000Z",
      },
      {
        id: "l2",
        action: "election.updated",
        actor: "Maria K.",
        createdAt: "2026-07-24T09:20:00.000Z",
      },
    ],
    generatedAt: "2026-08-01T16:05:00.000Z",
  };
}
