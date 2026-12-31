import { requireRole, rateLimit } from "@/lib/auth";
import { Post, User } from "@/lib/models";
import { Evidence, MentorProfile, Talent } from "@/lib/social";
import { searchWords } from "@/lib/finder";
import { invite, saveTalent } from "../talent-actions";
export default async function Finder({ searchParams }: any) {
  const u = await requireRole("company", "student"), { q = "", sent } = await searchParams, company = u.role === "company";
  const mine: any = company ? null : await Talent.findOne({ user: u._id }).lean();
  let found: any[] = [], ai = false, note = "";
  if (q && !(await rateLimit(`finder:${u._id}`, 30))) note = "Too many searches. Try again later.";
  else if (q) {
    const s = await searchWords(String(q).slice(0, 300)); ai = s.ai;
    const rank = (text: string) => s.words.filter((x) => text.toLowerCase().includes(x));
    if (company) {
      const rows: any[] = await Talent.find({ visible: true }).populate("user", "name district skills sample").limit(500).lean();
      found = rows.filter((r) => r.user && (!u.guest || r.user.sample)).map((r) => ({ id: String(r.user._id), name: r.user.name, about: r.headline, skills: r.user.skills, hits: rank(`${r.headline} ${r.user.skills.join(" ")}`) }));
    } else {
      const ok = await User.find({ role: "mentor", approved: true }).distinct("_id");
      const rows: any[] = await MentorProfile.find({ user: { $in: ok } }).lean();
      const names: any[] = await User.find({ _id: { $in: ok } }).select("name").lean();
      found = rows.map((r) => ({ id: String(r.user), name: names.find((n) => String(n._id) === String(r.user))?.name, about: r.expertise, skills: [], hits: rank(r.expertise ?? "") }));
    }
    found = found.filter((x) => x.hits.length).sort((a, b) => b.hits.length - a.hits.length).slice(0, 3);
    for (const x of found) x.proof = await Evidence.find({ student: x.id }).distinct("skill");
  }
  const posts: any[] = company ? await Post.find({ company: u._id, deadline: { $gt: new Date() } }).select("title").lean() : [];
  return <><h1 className="font-bold">{company ? "Talent Finder" : "Find a mentor"}</h1>
    {sent && <p role="status" className="card">Invitation request processed.</p>}
    <section className="space-y-4 rounded-2xl bg-slate-950 p-5 text-slate-100">
      <p className="w-fit rounded-2xl bg-white/10 p-3">{company ? "Tell me who you need, for example: environmental science expert." : "What do you want to learn?"}</p>
      {q && <p className="ml-auto w-fit rounded-2xl bg-blue-600 p-3">{q}</p>}
      {q && <p className="w-fit rounded-2xl bg-white/10 p-3">{note || (found.length ? `${found.length} suggestion(s). ${ai ? "AI read your request; ranking is by keyword rules." : "Matched by keyword rules."} You decide.` : "No match yet. Try other words.")}</p>}
      {found.map((x) => <article key={x.id} className="space-y-2 rounded-2xl bg-white p-4 text-slate-900"><h2 className="font-semibold">{company ? <a className="underline" href={`/talent/${x.id}`}>{x.name}</a> : x.name}</h2><p>{x.about}</p>
        <p>{x.skills.map((k: string) => `${k} (${x.proof.includes(k) ? "Evidence added" : "Claimed"})`).join(", ")}</p><p className="text-green-700">Matched: {x.hits.join(", ")}</p>
        {company ? posts.length ? <form action={invite} className="flex flex-wrap gap-2"><input type="hidden" name="student" value={x.id} /><select name="post" aria-label="Post" className="!w-auto">{posts.map((p) => <option key={String(p._id)} value={String(p._id)}>{p.title}</option>)}</select><button className="btn">Invite to apply</button></form> : <a className="underline" href="/dashboard">Publish a post to invite</a>
          : <a className="btn" href="/mentors">Request a session</a>}</article>)}
      <form className="flex gap-2"><input name="q" required aria-label="Your request" placeholder="Type your request" className="text-slate-900" /><button className="btn">Send</button></form></section>
    {!company && <form action={saveTalent} className="card space-y-3"><h2 className="font-semibold">Let companies find me (optional)</h2>
      <input name="headline" placeholder="Your field, e.g. Environmental science, water testing" defaultValue={mine?.headline} />
      <label className="block"><input type="checkbox" name="visible" defaultChecked={mine?.visible} /> Show my name, photo, about, education, work, link, skills, evidence, certificates and verification score to companies. My CV is shared only if I apply.</label><button className="btn">Save</button></form>}</>;
}
