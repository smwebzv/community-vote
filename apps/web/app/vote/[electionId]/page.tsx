import { AppNav } from "@/components/nav";
import { getElectionById } from "@/app/actions/election/getbyid/actions";
import { notFound } from "next/navigation";
import { VoteClient } from "../../../components/vote/vote-client";
import { electionPhase } from "@/lib/election-utils";
import { isSafeId } from "@/lib/api-path";

export default async function VotePage({
  params,
  searchParams,
}: {
  params: Promise<{ electionId: string }>;
  searchParams: { communityId?: string };
}) {
  const { electionId } = await params;
  const { communityId } = await searchParams;
  if (!isSafeId(electionId) || !isSafeId(communityId)) notFound();
  const election = await getElectionById(electionId, communityId);
  if (!election || "error" in election) {
    notFound();
  }
  return (
    <>
      <AppNav communityId={communityId ?? ""} />
      <VoteClient
        election={election}
        communityId={communityId ?? ""}
        phase={electionPhase(election)}
      />
    </>
  );
}
