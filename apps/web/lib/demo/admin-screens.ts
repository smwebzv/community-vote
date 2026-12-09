import type { Locale } from "@/lib/i18n/config";
import type { Election, Turnout } from "@/lib/types";
import type { ResultSection, ScreenMember } from "@/components/admin/screens";

/*
  Made-up data for the demo admin screens (app/dev/screens). Nothing here
  reaches a real account or the database. Fixed dates keep the screens the
  same from one look to the next.
*/

export const DEMO_COMMUNITY_ID = "demo-maple-court";
export const DEMO_RESULTS_ELECTION_ID = "demo-cleaning";

type DemoCopy = {
  community: string;
  admin: { name: string; email: string };
  elections: [title: string, options: string[]][];
  pending: [name: string, email: string][];
  approved: [name: string, email: string][];
};

const COPY: Record<Locale, DemoCopy> = {
  en: {
    community: "Maple Court Residents",
    admin: { name: "George Lambrou", email: "george@example.com" },
    elections: [
      ["Should we repaint the stairwell this spring?", ["Yes, repaint it", "No, not this year"]],
      ["New intercom at the entrance", ["Yes, install it", "No, keep the old one"]],
      ["Which company should clean the building?", ["Clean Co", "Shine Plus", "Caretaker Mike"]],
      ["Approve the 2027 building budget", ["Approve", "Reject"]],
    ],
    pending: [
      ["Andreas Christou", "andreas@example.com"],
      ["Helen Parker", "helen@example.com"],
      ["Maria Ioannou", "maria@example.com"],
    ],
    approved: [
      ["David Clarke", "david@example.com"],
      ["Sofia Nicolaou", "sofia@example.com"],
    ],
  },
  el: {
    community: "Κάτοικοι Πολυκατοικίας Αγία Φύλα",
    admin: { name: "Γιώργος Λάμπρου", email: "giorgos@example.com" },
    elections: [
      ["Να βάψουμε τη σκάλα την άνοιξη;", ["Ναι, να βαφτεί", "Όχι φέτος"]],
      ["Νέο θυροτηλέφωνο στην είσοδο", ["Ναι, να μπει", "Όχι, κρατάμε το παλιό"]],
      ["Ποια εταιρεία να καθαρίζει την πολυκατοικία;", ["Καθαρό Σπίτι", "Λάμψη Plus", "Κύριος Νίκος"]],
      ["Έγκριση προϋπολογισμού 2027", ["Έγκριση", "Απόρριψη"]],
    ],
    pending: [
      ["Αντρέας Χριστοδούλου", "andreas@example.com"],
      ["Ελένη Γεωργίου", "eleni@example.com"],
      ["Μαρία Ιωάννου", "maria@example.com"],
    ],
    approved: [
      ["Δημήτρης Κωνσταντίνου", "dimitris@example.com"],
      ["Σοφία Νικολάου", "sofia@example.com"],
    ],
  },
};

const ELIGIBLE = 24;

/** Options of a ballot, each with this many (anonymous) votes. */
function options(electionId: string, names: string[], counts: number[] = []) {
  return names.map((name, i) => ({
    id: `${electionId}-o${i}`,
    electionId,
    name,
    votes: Array.from({ length: counts[i] ?? 0 }, (_, n) => ({
      id: `${electionId}-o${i}-v${n}`,
      electionId,
      candidateId: `${electionId}-o${i}`,
    })),
  }));
}

function turnout(voted: number): Turnout {
  return { eligible: ELIGIBLE, voted, percent: Math.round((voted / ELIGIBLE) * 100) };
}

function election(
  id: string,
  [title, names]: [string, string[]],
  status: Election["status"],
  startDate: string,
  endDate: string,
  voted: number,
  counts?: number[],
): Election {
  return {
    id,
    title,
    description: null,
    status,
    startDate,
    endDate,
    candidates: options(id, names, counts),
    hasVoted: false,
    turnout: turnout(voted),
  };
}

const CLEANING_VOTES = [11, 7, 3];

/** Everything the demo admin screens show, in one language. */
export function demoAdmin(locale: Locale) {
  const c = COPY[locale];
  const [stairs, intercom, cleaning, budget] = c.elections;
  const elections: Election[] = [
    election("demo-stairs", stairs, "LIVE", "2026-11-25T08:00:00Z", "2026-12-02T18:00:00Z", 17),
    election("demo-intercom", intercom, "DRAFT", "2026-12-02T08:00:00Z", "2026-12-09T18:00:00Z", 0),
    election(DEMO_RESULTS_ELECTION_ID, cleaning, "CLOSED", "2026-11-14T08:00:00Z", "2026-11-21T18:00:00Z", 21, CLEANING_VOTES),
    election("demo-budget", budget, "CLOSED", "2026-10-17T08:00:00Z", "2026-10-24T18:00:00Z", 22, [16, 6]),
  ];
  const members: ScreenMember[] = [
    ...c.pending.map(([name, email], i) => ({ id: `p${i}`, name, email, memberStatus: "PENDING" })),
    ...c.approved.map(([name, email], i) => ({ id: `a${i}`, name, email, memberStatus: "APPROVED" })),
  ];

  const total = CLEANING_VOTES.reduce((sum, n) => sum + n, 0);
  const results: { title: string; sections: ResultSection[]; turnout: Turnout } = {
    title: cleaning[0],
    turnout: turnout(21),
    sections: [
      {
        id: "q1",
        title: cleaning[0],
        totalVotes: total,
        candidates: cleaning[1].map((name, i) => ({
          id: `${DEMO_RESULTS_ELECTION_ID}-o${i}`,
          name,
          voteCount: CLEANING_VOTES[i],
          percentage: Math.round((CLEANING_VOTES[i] / total) * 100),
        })),
      },
    ],
  };

  return {
    communityName: c.community,
    admin: c.admin,
    elections,
    members,
    pendingCount: c.pending.length,
    results,
  };
}
