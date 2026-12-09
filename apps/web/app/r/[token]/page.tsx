import {
  PublicResultsDocument,
  PublicResultsInvalid,
  type PublicResults,
} from "@/components/results/public-results";

async function loadResults(token: string): Promise<PublicResults | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/results/${encodeURIComponent(token)}`,
      { cache: "no-store" },
    );
    if (!res.ok) return null;
    return (await res.json()) as PublicResults;
  } catch {
    return null;
  }
}

export default async function PublicResultsPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const results = await loadResults(token);
  return results ? (
    <PublicResultsDocument results={results} />
  ) : (
    <PublicResultsInvalid />
  );
}
