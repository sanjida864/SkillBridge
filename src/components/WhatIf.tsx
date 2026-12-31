"use client";
import { useState } from "react";
import { matchScore } from "@/lib/match";
export default function WhatIf({ core, bonus, have }: { core: string[]; bonus: string[]; have: string[] }) {
  const [add, setAdd] = useState<string[]>([]);
  const now = matchScore(core, bonus, have), sim = matchScore(core, bonus, [...have, ...add]);
  return <section className="card space-y-2"><h2 className="font-semibold">What-if (Simulation)</h2>
    {[...now.missingCore, ...now.missingBonus].map((x) => <label key={x} className="mr-4 inline-block"><input type="checkbox" onChange={(e) => setAdd(e.target.checked ? [...add, x] : add.filter((y) => y !== x))} /> {x}</label>)}
    <p className="text-2xl font-bold" aria-live="polite">Simulation: {sim.score ?? "N/A"}{sim.score !== null && "%"}</p>
    <p>Saved skills do not change. A higher score does not prove proficiency or shortlist anyone.</p></section>;
}
