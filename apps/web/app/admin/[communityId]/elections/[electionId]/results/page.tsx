import { notFound, redirect } from "next/navigation";
import { ResultsScreen } from "@/components/admin/screens";
import { getElectionResultsById } from "@/app/actions/election/getElectionResults/actions";
import { getElectionById } from "@/app/actions/election/getbyid/actions";
import { resultSections } from "@/lib/election-utils";
import type { Turnout } from "@/lib/types";
import { getMessages } from "@/lib/i18n/messages";
import { getRequestLocale } from "@/lib/i18n/locale";

type CandidateResult = {
  id: string;
  name: string;
  voteCount: number;
  percentage: number;
};

type ResultSection = {
  id?: string;
  title?: string;
  totalVotes: number;
  candidates: CandidateResult[];
};

type ApiResponse = {
  electionResults?: {
    electionId: string;
    title: string;
    totalVotes: number;
    candidates: CandidateResult[];
    questions?: ResultSection[];
    turnout?: Turnout;
  };
  error?: string;
};

export default async function ElectionResults({
  params,
}: {
  params: Promise<{ electionId: string; communityId: string }>;
}) {
  const { electionId, communityId } = await params;
  const t = getMessages(await getRequestLocale());
  const ui = t.ui;

  let title = ui.results;
  let sections: ResultSection[] = [];
  let resultsToken: string | null = null;
  let turnout: Turnout | undefined;
  let closed = false;

  const election = await getElectionById(electionId, communityId);
  if (election && !("error" in election)) {
    resultsToken = election.resultsToken ?? null;
    turnout = election.turnout;
    closed = election.status === "CLOSED";
    // Sealed until voting closes: the election page shows turnout instead.
    if (!closed) redirect(`/admin/${communityId}/elections/${electionId}`);
  }

  const apiData = (await getElectionResultsById(electionId)) as ApiResponse;
  if (apiData?.electionResults) {
    title = apiData.electionResults.title || title;
    sections = apiData.electionResults.questions?.length
      ? apiData.electionResults.questions
      : [
          {
            title,
            totalVotes: apiData.electionResults.totalVotes ?? 0,
            candidates: apiData.electionResults.candidates ?? [],
          },
        ];
    turnout = apiData.electionResults.turnout ?? turnout;
  } else {
    if (!election || "error" in election) {
      notFound();
    }
    title = election.title;
    sections = resultSections(election);
  }

  return (
    <ResultsScreen
      ui={ui}
      communityId={communityId}
      electionId={electionId}
      title={title}
      sections={sections}
      turnout={turnout}
      resultsToken={resultsToken}
      closed={closed}
    />
  );
}
