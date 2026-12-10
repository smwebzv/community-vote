import { describe, expect, it } from "vitest";
import { ballotToText, draftToText, parseBallotText } from "./ballot-text";

const words = { yes: "Yes", no: "No" };
const parse = (text: string) => parseBallotText(text, words);
const shape = (text: string) =>
  parse(text).questions.map((q) => [q.title, q.options]);

describe("parseBallotText", () => {
  it("is empty for empty text", () => {
    expect(parse("")).toEqual({ questions: [], warnings: [] });
    expect(parse("  \n\n \t ")).toEqual({ questions: [], warnings: [] });
  });

  it("gives a question without answers Yes / No", () => {
    expect(parse("Should we install cameras?").questions).toEqual([
      {
        title: "Should we install cameras?",
        options: ["Yes", "No"],
        autoYesNo: true,
      },
    ]);
  });

  it("uses the lines under a question as its answers", () => {
    expect(
      shape("Which company?\nClean Co\nShine Plus\nCaretaker Mike"),
    ).toEqual([
      ["Which company?", ["Clean Co", "Shine Plus", "Caretaker Mike"]],
    ]);
  });

  it("starts a new question after an empty line", () => {
    expect(
      shape("Cameras at the entrance\n\nWhich colour\nWhite\nGrey"),
    ).toEqual([
      ["Cameras at the entrance", ["Yes", "No"]],
      ["Which colour", ["White", "Grey"]],
    ]);
  });

  it("starts a new question on a line ending with ?, even without an empty line", () => {
    expect(
      shape("Should we paint?\nWhich colour?\nWhite\nGrey\nWhen?\nMay\nJune"),
    ).toEqual([
      ["Should we paint?", ["Yes", "No"]],
      ["Which colour?", ["White", "Grey"]],
      ["When?", ["May", "June"]],
    ]);
  });

  it("treats the Greek question mark (;) as a question mark", () => {
    expect(shape("Να βάψουμε;\nΠοιο χρώμα;\nΛευκό\nΓκρι")).toEqual([
      ["Να βάψουμε;", ["Yes", "No"]],
      ["Ποιο χρώμα;", ["Λευκό", "Γκρι"]],
    ]);
  });

  it("drops bullets pasted from Word, email or chat apps", () => {
    expect(
      shape(
        "• Which colour?\n- White\n* Grey\n– Beige\n> Blue\n[ ] Green\n☐ Red",
      ),
    ).toEqual([
      ["Which colour?", ["White", "Grey", "Beige", "Blue", "Green", "Red"]],
    ]);
  });

  it("drops a) b) lettering but keeps initials like M. Jovanović", () => {
    expect(shape("Who for chair?\na) Ana\nb) M. Jovanović")).toEqual([
      ["Who for chair?", ["Ana", "M. Jovanović"]],
    ]);
  });

  it("drops numbering of a numbered list", () => {
    expect(
      shape("1. Should we paint?\n\n2. Which colour?\n1) White\n2) Grey"),
    ).toEqual([
      ["Should we paint?", ["Yes", "No"]],
      ["Which colour?", ["White", "Grey"]],
    ]);
  });

  it("keeps a number that is part of the answer", () => {
    expect(shape("Where?\n2. floor\nRoof")).toEqual([
      ["Where?", ["2. floor", "Roof"]],
    ]);
    expect(shape("Budget?\n1.5 million\n2 million")).toEqual([
      ["Budget?", ["1.5 million", "2 million"]],
    ]);
  });

  it("splits a single answer line on commas", () => {
    expect(shape("Which colour?\nWhite, grey, beige")).toEqual([
      ["Which colour?", ["White", "grey", "beige"]],
    ]);
  });

  it("warns about a question with only one answer", () => {
    const { questions, warnings } = parse("First?\n\nSecond?\nOnly this");
    expect(questions[1].options).toEqual(["Only this"]);
    expect(warnings).toEqual([{ kind: "oneAnswer", question: 2 }]);
  });

  it("shows a repeated answer once and says so", () => {
    const { questions, warnings } = parse("Colour?\nWhite\nGrey\nwhite");
    expect(questions[0].options).toEqual(["White", "Grey"]);
    expect(warnings).toEqual([
      { kind: "duplicate", question: 1, answer: "white" },
    ]);
  });

  it("tidies spaces, tabs and Windows line endings", () => {
    expect(shape("  Which   colour?\r\n\tWhite  \r\n  Grey\r\n")).toEqual([
      ["Which colour?", ["White", "Grey"]],
    ]);
  });

  it("ignores a lone bullet line", () => {
    expect(shape("Colour?\n-\nWhite\n•\nGrey")).toEqual([
      ["Colour?", ["White", "Grey"]],
    ]);
  });
});

describe("ballotToText", () => {
  it("writes blocks the parser reads back the same", () => {
    const questions = [
      { title: "Should we paint?", options: ["Yes", "No"] },
      { title: "Which colour?", options: ["White", "Grey"] },
    ];
    const text = ballotToText(questions, words);
    expect(text).toBe("Should we paint?\n\nWhich colour?\nWhite\nGrey");
    expect(shape(text)).toEqual(questions.map((q) => [q.title, q.options]));
  });
});

describe("numbered answers", () => {
  it("drops 1, 2, 3 but keeps dates that start with a number", () => {
    expect(shape("Which company?\n1. Clean Co\n2. Shine Plus")).toEqual([
      ["Which company?", ["Clean Co", "Shine Plus"]],
    ]);
    expect(shape("Kada je sastanak?\n15. januar\n22. januar")).toEqual([
      ["Kada je sastanak?", ["15. januar", "22. januar"]],
    ]);
  });
});

describe("draftToText", () => {
  const read = (questions: Parameters<typeof draftToText>[0]) =>
    shape(draftToText(questions, words));

  it("is read back as the same questions and answers", () => {
    const questions = [
      { title: "Install cameras?", answers: ["Yes", "No"] },
      { title: "Which company?", answers: ["Clean Co, 80 €", "Shine Plus"] },
      { title: "Kada je sastanak?", answers: ["15. januar", "22. januar"] },
      { title: "Να μπουν κάμερες;", answers: ["Ναι", "Όχι"] },
    ];
    expect(read(questions)).toEqual(
      questions.map((q) => [q.title, q.answers]),
    );
  });

  it("keeps line breaks and question marks from splitting a question", () => {
    expect(
      read([{ title: "Which\n\ncolour?", answers: ["White?", "Dark\ngrey"] }]),
    ).toEqual([["Which colour?", ["White", "Dark grey"]]]);
  });
});
