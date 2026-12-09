import { LocalRange, LocalTime } from "@/components/local-time";
import type { Locale } from "@/lib/i18n/config";
import { localeTag } from "@/lib/i18n/config";
import type { RecordCopy } from "@/lib/i18n/record";
import { fill } from "@/lib/i18n/ui";
import { closingLine, leader } from "@/lib/election-record";
import type { ElectionRecord } from "@/lib/types";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-9">
      <h2 className="break-after-avoid border-b border-slate-200 pb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 py-2 sm:grid-cols-[13rem_1fr] sm:gap-4">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-[15px] text-slate-900">{children}</dd>
    </div>
  );
}

/**
 * A closed vote as a document a board can file: plain, black on white, and
 * laid out for A4/Letter when printed (the browser's "Save as PDF" does the
 * rest, so there is no PDF library and nothing leaves the page).
 */
export function ElectionRecordDocument({
  record,
  copy,
  locale,
  siteUrl,
  sample = false,
}: {
  record: ElectionRecord;
  copy: RecordCopy;
  locale: Locale;
  siteUrl: string;
  sample?: boolean;
}) {
  const { election, turnout } = record;
  const created = record.events.find(
    (event) => event.action === "election.created",
  );
  const many = record.questions.length > 1;
  const share = new Intl.NumberFormat(localeTag(locale), {
    maximumFractionDigits: 1,
  });
  const resultsUrl = record.resultsToken
    ? `${siteUrl.replace(/^https?:\/\//, "")}/r/${record.resultsToken}`
    : null;

  return (
    <article className="election-record mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white px-6 py-8 text-slate-900 shadow-[0_20px_60px_-40px_rgb(48_36_32/0.45)] sm:px-12 sm:py-12 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
      <header className="flex flex-col gap-4 border-b-2 border-slate-900 pb-6 sm:flex-row sm:items-start sm:justify-between print:flex-row">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
            {copy.eyebrow}
            {sample ? (
              <span className="rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-amber-800">
                {copy.sampleBadge}
              </span>
            ) : null}
          </p>
          <h1 className="mt-3 font-display text-3xl font-medium leading-tight tracking-tight sm:text-[2.1rem]">
            {election.title}
          </h1>
          <p className="mt-2 text-base text-slate-600">
            {record.community.title}
          </p>
        </div>
        <div className="shrink-0 sm:text-right print:text-right">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-slate-500">
            {copy.recordId}
          </p>
          <p className="mt-1 font-mono text-xs text-slate-700">{election.id}</p>
        </div>
      </header>

      {election.description ? (
        <p className="mt-6 whitespace-pre-line text-[15px] leading-relaxed text-slate-700">
          {election.description}
        </p>
      ) : null}

      <Section title={copy.details}>
        <dl className="divide-y divide-slate-100">
          <Row label={copy.created}>
            <LocalTime value={election.createdAt} variant="stamp" />
            {created ? ` · ${fill(copy.by, { name: created.actor })}` : null}
          </Row>
          <Row label={copy.period}>
            <LocalRange
              start={election.startDate}
              end={election.endDate}
              variant="stamp"
            />
          </Row>
          <Row label={copy.closed}>
            <LocalTime
              value={election.closedAt ?? election.endDate}
              variant="stamp"
            />
            <span className="block text-sm text-slate-500">
              {closingLine(record, copy)}
            </span>
          </Row>
        </dl>
      </Section>

      {turnout ? (
        <Section title={copy.turnout}>
          <dl className="grid grid-cols-3 divide-x divide-slate-200 rounded-xl border border-slate-200">
            {[
              [copy.eligible, turnout.eligible],
              [copy.voted, turnout.voted],
              [copy.turnoutPct, `${turnout.percent}%`],
            ].map(([label, value]) => (
              <div key={String(label)} className="px-4 py-3">
                <dt className="text-xs text-slate-500">{label}</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs text-slate-500">
            {record.eligibleAtClose ? copy.eligibleNote : copy.eligibleNoteNow}
          </p>
        </Section>
      ) : null}

      <Section title={copy.results}>
        <div className="space-y-8">
          {record.questions.map((question, index) => {
            const top = leader(question.candidates);
            const tied =
              !top && question.candidates.some((c) => c.voteCount > 0);
            return (
              <div key={question.id} className="break-inside-avoid">
                {many ? (
                  <h3 className="mb-3 text-base font-semibold">
                    <span className="mr-2 font-mono text-xs text-slate-500">
                      {fill(copy.questionN, { n: index + 1 })}
                    </span>
                    {question.title}
                  </h3>
                ) : null}
                <table className="w-full border-collapse text-[15px]">
                  <thead>
                    <tr className="border-b border-slate-300 text-left text-xs text-slate-500">
                      <th scope="col" className="py-2 pr-4 font-medium">
                        {copy.option}
                      </th>
                      <th scope="col" className="w-20 py-2 pr-4 text-right font-medium">
                        {copy.votes}
                      </th>
                      <th scope="col" className="w-20 py-2 text-right font-medium">
                        {copy.share}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {question.candidates.map((candidate) => (
                      <tr
                        key={candidate.id}
                        className="border-b border-slate-100"
                      >
                        <td className="py-2.5 pr-4">
                          <span className={top === candidate.id ? "font-semibold" : ""}>
                            {candidate.name}
                          </span>
                          {top === candidate.id ? (
                            <span className="ml-2 rounded border border-slate-300 px-1.5 py-0.5 align-middle font-mono text-[10px] uppercase tracking-wider text-slate-600">
                              {copy.mostVotes}
                            </span>
                          ) : null}
                        </td>
                        <td className="py-2.5 pr-4 text-right font-mono tabular-nums">
                          {candidate.voteCount}
                        </td>
                        <td className="py-2.5 text-right font-mono tabular-nums text-slate-600">
                          {share.format(candidate.percentage)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="text-sm">
                      <td className="pt-2.5 pr-4 text-slate-500">
                        {copy.ballots}
                      </td>
                      <td className="pt-2.5 pr-4 text-right font-mono font-semibold tabular-nums">
                        {question.totalVotes}
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
                {question.totalVotes === 0 ? (
                  <p className="mt-2 text-sm text-slate-500">{copy.noVotes}</p>
                ) : tied ? (
                  <p className="mt-2 text-sm text-slate-500">{copy.tie}</p>
                ) : null}
              </div>
            );
          })}
        </div>
      </Section>

      <Section title={copy.activity}>
        {record.events.length ? (
          <ol className="space-y-2 text-[15px]">
            {record.events.map((event) => (
              <li
                key={event.id}
                className="grid gap-1 sm:grid-cols-[13rem_1fr] sm:gap-4"
              >
                <span className="text-sm text-slate-500">
                  <LocalTime value={event.createdAt} variant="stamp" />
                </span>
                <span>
                  {copy.actions[event.action] ?? event.action}
                  <span className="text-slate-500">
                    {" · "}
                    {event.actor}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-slate-500">{copy.activityEmpty}</p>
        )}
      </Section>

      <Section title={copy.howTitle}>
        <ul className="list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-slate-700">
          {copy.how.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </Section>

      <footer className="mt-10 space-y-1.5 border-t border-slate-200 pt-5 text-xs leading-relaxed text-slate-500">
        {resultsUrl ? (
          <p>
            {copy.verify}{" "}
            <span className="font-mono text-slate-700">{resultsUrl}</span>
          </p>
        ) : null}
        <p>
          {copy.generatedBefore}{" "}
          <LocalTime value={record.generatedAt} variant="stamp" />{" "}
          {copy.generatedAfter}
        </p>
        <p>{copy.legal}</p>
      </footer>
    </article>
  );
}
