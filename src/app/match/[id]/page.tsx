import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { Post } from "@/lib/models";
import { learningOrder, matchScore, unlocks } from "@/lib/match";
import { Attempt, Evidence } from "@/lib/social";
import { level } from "@/lib/level";
import Explain from "@/components/Explain";
import WhatIf from "@/components/WhatIf";
import { apply } from "@/app/actions";
export default async function Match({ params, searchParams }: any) {
  const u = await requireRole("student"), { id } = await params, { e } = await searchParams;
  const p: any = /^[a-f0-9]{24}$/.test(id) ? await Post.findById(id).lean() : null;
  if (!p) notFound();
  const have: string[] = [...(u.skills ?? [])], m = matchScore(p.core, p.bonus, have), open = p.deadline > new Date();
  const passed = await Attempt.distinct("skill", { student: u._id, passed: true }) as string[], proof = await Evidence.distinct("skill", { student: u._id }) as string[];
  const count = await Promise.all(learningOrder(p.core, p.bonus, have).map(async (g) => ({ ...g, n: await Post.countDocuments({ deadline: { $gt: new Date() }, $or: [{ core: g.skill }, { bonus: g.skill }] }) })));
  return <><h1 className="text-2xl font-bold">{p.title}</h1>{e && <p role="alert" className="card">{e}</p>}<p className="whitespace-pre-line">{p.description}</p>
    <div className="card flex flex-wrap items-center gap-6">
      <div className="grid size-28 place-items-center rounded-full" style={{ background: `conic-gradient(#2563EB ${m.score ?? 0}%, #e2e8f0 0)` }}><span className="grid size-22 place-items-center rounded-full bg-white text-2xl font-bold">{m.score === null ? "N/A" : `${m.score}%`}</span></div>
      <div><p className="text-green-700">Matched: {[...m.matchedCore, ...m.matchedBonus].map((x) => `${x} (${level(x, passed, proof)})`).join(", ") || "none"}</p>
        <p className="text-amber-700">Missing Core: {m.missingCore.join(", ") || "none"}<br />Missing Bonus: {m.missingBonus.join(", ") || "none"}</p>
        <p>Guidance only, not a hiring decision.</p></div></div>
    {count.length > 0 && <section className="card"><h2 className="font-semibold">Learn in this order</h2><ol className="list-decimal pl-5">{count.map((g) => <li key={g.skill}><a className="font-bold underline" href={`/roadmap/${encodeURIComponent(g.skill)}`}>{g.skill}</a> ({g.kind}). Asked by {g.n} open posts. {unlocks(g.skill).length ? `Foundation for ${unlocks(g.skill).join(", ")}.` : ""}<Explain skill={g.skill} /></li>)}</ol></section>}
    <a className="btn" href={`/interview/${id}`}>Practice Interview</a>
    <WhatIf core={[...p.core]} bonus={[...p.bonus]} have={have} />
    <form action={apply} className="card space-y-3"><h2 className="font-semibold">Apply</h2><p>{p.title}, {p.pay ? `৳${p.pay}` : "Unpaid"}. CV: {u.cvId ? "saved" : "missing"}. Applicants are never charged.</p>
      <input type="hidden" name="post" value={id} /><label className="block"><input type="checkbox" name="confirm" required /> Share my CV and skills with this company</label>
      <button className="btn disabled:opacity-50" disabled={!open}>{open ? "Apply Now" : "Closed"}</button></form></>;
}
