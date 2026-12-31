import { test } from "node:test";
import assert from "node:assert/strict";
import { level } from "../src/lib/level";
test("assessed beats evidence, otherwise claimed", () => {
  assert.equal(level("JavaScript", ["JavaScript"], ["JavaScript"]), "Assessed");
  assert.equal(level("React", [], ["React"]), "Evidence added");
  assert.equal(level("CSS", [], []), "Claimed");
});
