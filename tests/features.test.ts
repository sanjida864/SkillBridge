import { test } from "node:test";
import assert from "node:assert/strict";
import { SKILLS } from "../src/lib/match";
import { QUIZ, topics } from "../src/lib/learn";
import { searchWords } from "../src/lib/finder";

test("every skill has five questions with three different options", () => {
  for (const skill of SKILLS) {
    assert.equal(QUIZ[skill]?.length, 5, skill);
    for (const q of QUIZ[skill]) assert.equal(new Set(q.slice(1)).size, 3, q[0]);
  }
});
test("SQL roadmap follows the plan", () => assert.deepEqual(topics("SQL"), ["Basics", "SELECT/WHERE", "JOIN", "Practice"]));
test("finder works without an AI key", async () => {
  delete process.env.ANTHROPIC_API_KEY;
  const r = await searchWords("need an environmental science expert");
  assert.equal(r.ai, false);
  assert.deepEqual(r.words, ["environmental", "science"]);
});
