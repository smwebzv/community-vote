import { describe, expect, it } from "vitest";
import { editDistance, suggestEmail } from "./email-typo";

describe("suggestEmail", () => {
  it.each([
    ["ana@gnail.com", "ana@gmail.com"],
    ["ana@gmial.com", "ana@gmail.com"],
    ["ana@gmai.com", "ana@gmail.com"],
    ["ana@gmaill.com", "ana@gmail.com"],
    ["ana@gmail.con", "ana@gmail.com"],
    ["ana@gmail.co", "ana@gmail.com"],
    ["ana@gmail.cm", "ana@gmail.com"],
    ["ana@gmail.gr", "ana@gmail.com"],
    ["ana@hotmial.com", "ana@hotmail.com"],
    ["ana@hotmail.con", "ana@hotmail.com"],
    ["ana@yaho.com", "ana@yahoo.com"],
    ["ana@outlok.com", "ana@outlook.com"],
    ["ana@iclod.com", "ana@icloud.com"],
    ["ana@hotmail.gt", "ana@hotmail.gr"],
    ["ana@otenet.gt", "ana@otenet.gr"],
  ])("suggests a fix for %s", (typed, expected) => {
    expect(suggestEmail(typed)).toBe(expected);
  });

  it.each([
    "ana@gmail.com",
    "ana@GMAIL.com",
    "ana@mail.com",
    "ana@email.com",
    "ana@ymail.com",
    "ana@me.com",
    "ana@hotmail.fr",
    "ana@yahoo.fr",
    "ana@gmx.com",
    "ana@outlook.com.gr",
    "ana@cytanet.com.cy",
    "ana@mycompany.gr",
    "ana@university.ac.cy",
  ])("leaves a real address alone: %s", (typed) => {
    expect(suggestEmail(typed)).toBeNull();
  });

  it("keeps the local part exactly as typed and trims spaces", () => {
    expect(suggestEmail("  Ana.Petrou@GNAIL.com ")).toBe("Ana.Petrou@gmail.com");
  });

  it("ignores input that is not an address yet", () => {
    expect(suggestEmail("")).toBeNull();
    expect(suggestEmail("ana")).toBeNull();
    expect(suggestEmail("ana@")).toBeNull();
    expect(suggestEmail("@gnail.com")).toBeNull();
  });
});

describe("editDistance", () => {
  it("counts a swap of neighbouring letters as one edit", () => {
    expect(editDistance("gmial", "gmail")).toBe(1);
    expect(editDistance("gnail", "gmail")).toBe(1);
    expect(editDistance("abc", "abc")).toBe(0);
  });
});
