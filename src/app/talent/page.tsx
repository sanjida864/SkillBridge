import Link from "next/link";
import { requireRole, rateLimit } from "@/lib/auth";
import { User } from "@/lib/models";
import { Attempt, Evidence, MentorProfile, Talent } from "@/lib/social";
import { keywordHits, searchWords } from "@/lib/finder";
import { level } from "@/lib/level";
import { saveTalent } from "../talent-actions";
export default async function Finder({ searchParams }: any) {
  const u = await requireRole("company", "student"), { q = "", sent } = await searchParams, company = u.role === "company";
  const mine: any = company ? null : await Talent.findOne({ user: u._id }).lean();
  let found: any[] = [], ai = false, note = "";
  if (q && !(await rateLimit(`finder:${u._id}`, 30))) note = "Too many searches. Try again later.";
  else if (q) {
    const s = await searchWords(String(q).slice(0, 300)); ai = s.ai;
    const hits = (text: string) => keywordHits(s.words, text);
    if (company) {
      const rows: any[] = await Talent.find({ visible: true }).populate("user", "name skills").limit(500).lean();
      found = await Promise.all(rows.filter((r) => r.user).map(async (r) => {
        const [passed, proof] = await Promise.all([Attempt.distinct("skill", { student: r.user._id, passed: true }), Evidence.distinct("skill", { student: r.user._id })]);
        const skills = (r.user.skills ?? []).map((k: string) => ({ k, level: level(k, passed as string[], proof as string[]) }));
        return { id: String(r.user._id), name: r.user.name, about: r.headline, skills, hits: hits(`${r.headline} ${r.user.skills.join(" ")}`), strength: skills.filter((x: any) => hits(x.k).length && x.level !== "Claimed").length };
      }));
    } else {
      const ok = await User.find({ role: "mentor", approved: true }).select("name").lean() as any[];
      const rows: any[] = await MentorProfile.find({ user: { $in: ok.map((m) => m._id) } }).lean();
      found = rows.map((r) => ({ id: String(r.user), name: ok.find((m) => String(m._id) === String(r.user))?.name, about: r.expertise, skills: [], hits: hits(r.expertise ?? ""), strength: 0 }));
    }
    found = found.filter((x) => x.hits.length).sort((a, b) => b.hits.length - a.hits.length || b.strength - a.strength).slice(0, 3);
  }
  return <><h1 className="font-bold">{company ? "AI Match Making" : "Find a mentor"}</h1>{sent && <p role="status" className="card">Invitation request processed.</p>}
    <section className="space-y-4 rounded-2xl bg-[#102a56] p-4 text-slate-900 md:p-6">
      <p className="font-semibold text-amber-300">AI Chat</p>
      {q ? <p className="ml-auto w-fit max-w-md rounded-xl bg-teal-700 p-4 text-white">{q}</p> : <p className="w-fit rounded-xl bg-blue-50 p-4">{company ? "Who do you need? Example: a junior front-end developer who knows JavaScript and React." : "What do you want to learn?"}</p>}
      {q && <p className="w-fit max-w-md rounded-xl bg-blue-50 p-4">{note || (found.length ? "Here are the closest matches, with the evidence behind each skill." : "No match yet. Try other words.")}<span className="block text-sm text-slate-500">{ai ? "AI read your request." : "Keyword matching (AI not used)."} You decide.</span></p>}
      {found.map((x) => <article key={x.id} className="flex gap-4 rounded-xl bg-white p-4"><span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-xl bg-teal-100 text-2xl font-bold text-teal-800">{x.name?.[0]}</span>
        <div className="min-w-0"><h2 className="text-lg font-bold">{x.name}</h2><p>{x.about}</p>
          {x.skills.map((s: any) => <p key={s.k} className="font-medium text-teal-700">{s.k}: {s.level}</p>)}<p className="text-sm">Matched: {x.hits.join(", ")}</p>
          <Link className="font-semibold text-teal-700 underline" href={company ? `/talent/${x.id}` : "/mentors"}>{company ? "View profile ›" : "Request a session ›"}</Link></div></article>)}
      <form className="flex gap-2"><input name="q" required aria-label="Your request" placeholder="Type your request" /><button className="btn !w-auto">Send</button></form></section>
    {!company && <form action={saveTalent} className="card space-y-3"><h2 className="font-semibold">Let companies find me (optional)</h2>
      <input name="headline" placeholder="Your field, e.g. Junior Front-end Developer" defaultValue={mine?.headline} />
      <label className="block"><input type="checkbox" name="visible" defaultChecked={mine?.visible} /> Show my name, district, field, skills and evidence links to companies. My CV is shared only if I apply.</label><button className="btn">Save</button></form>}</>;
}
