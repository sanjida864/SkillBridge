import { test } from "node:test";
import assert from "node:assert/strict";
import { matchScore, learningOrder } from "../src/lib/match";
import { keywordHits, searchWords } from "../src/lib/finder";

const core = ["HTML", "CSS", "JavaScript"];
test("plan scores 47, 70, 77, 100", () => {
  const scores = [[], ["JavaScript"], ["React"], ["JavaScript", "React"]].map((x) => matchScore(core, ["React"], ["HTML", "CSS", ...x]).score);
  assert.deepEqual(scores, [47, 70, 77, 100]);
});
test("no skills listed gives N/A", () => assert.equal(matchScore([], [], ["CSS"]).score, null));
test("JavaScript comes before React", () => assert.deepEqual(learningOrder(core, ["React"], ["HTML", "CSS"]).map((g) => g.skill), ["JavaScript", "React"]));
test("java does not match javascript", () => assert.deepEqual(keywordHits(["java"], "JavaScript developer"), []));
test("a full stop does not hide a word", async () => {
  delete process.env.ANTHROPIC_API_KEY;
  assert.ok((await searchWords("We need a designer.")).words.includes("designer"));
});
