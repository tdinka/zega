import { describe, expect, it } from "vitest";
import { buildTest, grade, verdict, type Asked } from "@/lib/quiz";
import { QUESTIONS, TEST_INFO } from "@/lib/content";

const answers = (right: number, wrong: number): Asked[] => [
  ...Array.from({ length: right }, (_, i) => ({ n: i + 1, said: "", correct: true })),
  ...Array.from({ length: wrong }, (_, i) => ({ n: 100 + i, said: "", correct: false })),
];
const q = (n: number) => QUESTIONS.find((x) => x.n === n)!;

describe("USCIS stop rules", () => {
  it("matches the official 2025 test: 20 asked, 12 to pass", () => {
    expect(TEST_INFO.standard).toMatchObject({ asked: 20, toPass: 12, toFail: 9 });
  });

  it("stops as soon as the learner passes", () => {
    expect(verdict("standard", answers(11, 0))).toBe("continue");
    expect(verdict("standard", answers(12, 0))).toBe("passed");
    expect(verdict("standard", answers(12, 8))).toBe("passed");
  });

  it("stops as soon as passing is no longer possible", () => {
    expect(verdict("standard", answers(11, 8))).toBe("continue");
    expect(verdict("standard", answers(0, 9))).toBe("failed");
  });

  it("applies the same logic to the 65/20 test", () => {
    const t = TEST_INFO.sixtyFiveTwenty;
    expect(verdict("sixtyFiveTwenty", answers(t.toPass, 0))).toBe("passed");
    expect(verdict("sixtyFiveTwenty", answers(0, t.toFail))).toBe("failed");
    expect(verdict("sixtyFiveTwenty", answers(t.toPass - 1, t.toFail - 1))).toBe("continue");
  });

  it("builds a test of the right size with no repeated questions", () => {
    const { questions } = buildTest("standard", "CA", { senator: "x", representative: "y", governor: "z" });
    expect(questions).toHaveLength(20);
    expect(new Set(questions.map((x) => x.n)).size).toBe(20);
  });
});

describe("answer grading", () => {
  it("accepts official answers, with or without the words in parentheses", () => {
    expect(grade(q(1), "Republic", "CA", {}).correct).toBe(true);
    expect(grade(q(6), "the rights of Americans", "CA", {}).correct).toBe(true);
    expect(grade(q(6), "the basic rights of Americans", "CA", {}).correct).toBe(true);
  });

  it("rejects wrong answers", () => {
    expect(grade(q(1), "monarchy", "CA", {}).correct).toBe(false);
    expect(grade(q(20), "", "CA", {}).correct).toBe(false);
  });

  it("does not credit an answer that only repeats the question", () => {
    expect(grade(q(128), "Veterans Day is a holiday", "CA", {}).correct).toBe(false);
    expect(grade(q(128), "a holiday to honor people who served in the military", "CA", {}).correct).toBe(true);
  });

  it("grades a spoken self-correction on what was said last", () => {
    expect(grade(q(1), "monarchy... no, sorry, republic", "CA", {}).correct).toBe(true);
  });

  it("accepts any one of the speech recognizer's guesses", () => {
    expect(grade(q(1), "re public an | republic", "CA", {}).correct).toBe(true);
  });
});
