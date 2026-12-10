/**
 * Turns a ballot typed (or pasted) as plain text into questions and answers.
 *
 *   Should we install cameras?          <- no answers: Yes / No
 *
 *   Which company should clean?         <- first line of a block: the question
 *   Clean Co                            <- the lines under it: the answers
 *   Shine Plus
 *
 * A new question starts after an empty line, or on a line that ends with a
 * question mark. Bullets and numbering pasted from Word, email or chat apps
 * are dropped. The rules are kept few on purpose: the live preview shows the
 * result, so people correct the text instead of learning a syntax.
 */

export type ParsedQuestion = {
  title: string;
  options: string[];
  /** Nothing was written under the question, so Yes / No was filled in. */
  autoYesNo: boolean;
};

export type BallotWarning =
  /** `question` is 1-based, as shown to the user. */
  | { kind: "oneAnswer"; question: number }
  | { kind: "duplicate"; question: number; answer: string };

export type ParsedBallot = {
  questions: ParsedQuestion[];
  warnings: BallotWarning[];
};

type YesNo = { yes: string; no: string };

// "?", the Greek question mark (people type ";"), Arabic and full-width ones.
const QUESTION_END = /[?;;؟？]$/u;
// "- ", "• ", "* ", "> " (email quote), "[ ] ", "☐ ", "✓ " ...
const BULLET = /^(?:[-–—*•·▪◦‣●○■□➢➤►>]+|\[\s?[xX✓✔]?\s?\]|[☐☑✓✔])\s*/u;
// "a) ", "(b) ": letter + bracket. "M. Jovanović" is left alone on purpose.
const LETTER = /^\(?\p{L}\)\s+/u;
// "1. ", "2) ", "(3) " but not "2.5 million".
const NUMBER = /^\(?\d{1,2}[.)](?=\s|\p{L})\s*/u;

const tidy = (line: string) => line.replace(/\s+/g, " ").trim();
const stripBullet = (line: string) =>
  line.replace(BULLET, "").replace(LETTER, "").trim();
const stripNumber = (line: string) => line.replace(NUMBER, "").trim();
const isQuestionLine = (line: string) => QUESTION_END.test(line);

export function parseBallotText(text: string, words: YesNo): ParsedBallot {
  const blocks: string[][] = [];
  let current: string[] | null = null;

  for (const raw of text.replace(/\r\n?/g, "\n").split("\n")) {
    const line = tidy(raw);
    if (!line) {
      current = null;
      continue;
    }
    // A lone bullet ("-", "•") is neither a question nor an answer.
    if (!stripBullet(line)) continue;
    if (current === null || isQuestionLine(line)) {
      current = [line];
      blocks.push(current);
    } else {
      current.push(line);
    }
  }

  // Numbering is only stripped when it is clearly a list, so an answer like
  // "2. floor" survives on its own.
  const allQuestionsNumbered =
    blocks.length >= 2 && blocks.every(([q]) => NUMBER.test(stripBullet(q)));

  const questions: ParsedQuestion[] = [];
  const warnings: BallotWarning[] = [];

  for (const [first, ...rest] of blocks) {
    let title = stripBullet(first);
    if (allQuestionsNumbered || isQuestionLine(title))
      title = stripNumber(title);
    if (!title) continue;
    const n = questions.length + 1;

    let answers = rest.map(stripBullet).filter(Boolean);
    // Counting 1, 2, 3: numbering. "15. januar" and "22. januar" are dates.
    const counts = (a: string, i: number) =>
      NUMBER.test(a) && parseInt(a.replace("(", ""), 10) === i + 1;
    if (answers.length >= 2 && answers.every(counts)) {
      answers = answers.map(stripNumber).filter(Boolean);
    }
    // "White, grey, beige" on one line.
    if (answers.length === 1 && /[,;]/.test(answers[0])) {
      answers = answers[0]
        .split(/\s*[,;]\s*/)
        .map((a) => a.trim())
        .filter(Boolean);
    }

    const seen = new Set<string>();
    const options: string[] = [];
    for (const answer of answers) {
      const key = answer.toLocaleLowerCase();
      if (seen.has(key)) {
        warnings.push({ kind: "duplicate", question: n, answer });
        continue;
      }
      seen.add(key);
      options.push(answer);
    }

    if (options.length === 0) {
      questions.push({
        title,
        options: [words.yes, words.no],
        autoYesNo: true,
      });
      continue;
    }
    if (options.length === 1) warnings.push({ kind: "oneAnswer", question: n });
    questions.push({ title, options, autoYesNo: false });
  }

  return { questions, warnings };
}

/**
 * The other way round, for switching from the detailed form back to text.
 * A plain Yes / No is left out: the parser puts it back on its own.
 */
export function ballotToText(
  questions: { title: string; options: string[] }[],
  words: YesNo,
): string {
  const isYesNo = (options: string[]) =>
    options.length === 2 &&
    options[0].toLocaleLowerCase() === words.yes.toLocaleLowerCase() &&
    options[1].toLocaleLowerCase() === words.no.toLocaleLowerCase();

  return questions
    .filter((q) => q.title.trim() || q.options.length)
    .map((q) =>
      [q.title.trim(), ...(isYesNo(q.options) ? [] : q.options)].join("\n"),
    )
    .join("\n\n");
}

/**
 * A ballot written by AI as text that the parser above reads back unchanged:
 * every question and answer on one line, and no answer that ends like a
 * question, which would start a new one.
 */
export function draftToText(
  questions: { title: string; answers: string[] }[],
  words: YesNo,
): string {
  return ballotToText(
    questions.map(({ title, answers }) => ({
      title: tidy(title),
      options: answers
        .map((answer) => tidy(answer).replace(/[?;;؟？\s]+$/u, ""))
        .filter(Boolean),
    })),
    words,
  );
}
