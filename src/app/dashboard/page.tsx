import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { Application, Post, User } from "@/lib/models";
import { Feed, Invite, MentorRequest, Practice, Progress } from "@/lib/social";
import { learningOrder, matchScore, SKILLS } from "@/lib/match";
import { demoPeople } from "@/lib/demo";
import { Talent } from "@/lib/social";
import { approve, createPost, setStatus } from "../actions";

export default async function Dashboard({ searchParams }: any) {
  const u = await requireRole(), { e } = await searchParams;
  const own = u.role === "company" ? { company: u._id } : u.role === "student" ? { student: u._id } : {};
  const all: any[] = await Application.find(own).select("status").lean();
  const counts = ["Applied", "Shortlisted", "Rejected"].map((k) => [k, all.filter((a) => a.status === k).length] as [string, number]);
  const invites: any[] = u.role === "student" ? await Invite.find({ student: u._id }).populate("post company", "title name").lean() : [];
  const done = u.role === "student" ? (await Progress.find({ student: u._id }).lean()).reduce((n: number, r: any) => n + r.done.length, 0) : 0;
  const tiles = u.role === "student" ? [["Skills", u.skills?.length ?? 0], ["Applications", all.length], ["Tasks done", done], ["Invitations", invites.length]] : [["Applications", all.length], ...counts];
  const stats = <><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{tiles.map(([k, v], i) => <div key={k} className={`rounded-2xl p-4 text-white ${i % 3 ? "bg-slate-800" : "bg-blue-600"}`}><p>{k}</p><p className="text-3xl font-bold">{v}</p></div>)}</div>
    <div className="card space-y-2"><h2 className="font-semibold">Application status</h2>{counts.map(([k, v]) => <div key={k} className="flex items-center gap-3"><span className="w-24">{k}</span><div className="h-3 flex-1 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-blue-600" style={{ width: `${all.length ? (v / all.length) * 100 : 0}%` }} /></div><b>{v}</b></div>)}</div>
    {invites.map((x) => <a key={String(x._id)} href={`/match/${x.post?._id}`} className="card block">✦ {x.company?.name} invited you to apply: {x.post?.title}</a>)}</>;
  let extra: any = null;
  if (u.role === "student") {
    const have: string[] = [...(u.skills ?? [])];
    const open: any[] = await Post.find({ deadline: { $gt: new Date() } }).limit(50).lean();
    const best = open.map((x) => ({ x, n: matchScore(x.core, x.bonus, have).score ?? 0 })).sort((a, b) => b.n - a.n).slice(0, 3);
    const gap = best[0] ? learningOrder(best[0].x.core, best[0].x.bonus, have)[0] : null;
    const [practice, asks, news] = await Promise.all([Practice.countDocuments({ student: u._id }), MentorRequest.countDocuments({ student: u._id }), Feed.find({ hidden: false }).sort({ createdAt: -1 }).limit(3).lean()]);
    extra = <div className="grid gap-3 md:grid-cols-2">
      <div className="card"><h2 className="font-semibold">Recommended</h2>{best.map((b) => <a key={String(b.x._id)} className="block underline" href={`/match/${b.x._id}`}>{b.x.title} ({b.n}%)</a>)}{!best.length && <p>No open posts.</p>}</div>
      <div className="card"><h2 className="font-semibold">Priority skill gap</h2>{gap ? <a className="underline" href={`/roadmap/${encodeURIComponent(gap.skill)}`}>{gap.skill}</a> : <p>No gap found.</p>}</div>
      <a className="card" href="/mentors">Mentor requests: <b>{asks}</b><br />Interview answers practised: <b>{practice}</b></a>
      <div className="card"><h2 className="font-semibold">Latest in Feed</h2>{(news as any[]).map((n) => <a key={String(n._id)} className="block truncate" href="/feed">{n.content}</a>)}</div></div>;
  }
  const head = <><h1 className="text-2xl font-bold">{u.name}</h1>{e && <p role="status" className="card">{e}</p>}{u.role !== "mentor" && stats}{extra}</>;
  if (u.role === "admin") {
    const list: any[] = await User.find({ role: { $in: ["company", "mentor"] } }).select("name email role approved").lean();
    return <>{head}{list.map((x) => <form action={approve} key={String(x._id)} className="card flex flex-wrap items-center gap-3">
      <span className="mr-auto">{x.name} ({x.role}): {x.approved ? "Verified" : "Unverified"}</span>
      <input type="hidden" name="id" value={String(x._id)} /><input type="hidden" name="value" value={x.approved ? "0" : "1"} />
      <button className="btn">{x.approved ? "Set Unverified" : "Approve"}</button></form>)}</>;
  }
  if (u.role === "student") {
    const apps: any[] = await Application.find({ student: u._id }).populate("post", "title").sort({ createdAt: -1 }).lean();
    return <>{head}<div className="card">Saved skills: {u.skills?.join(", ") || "none yet"} (Claimed). <Link className="text-blue-600 underline" href="/profile">Edit</Link></div>
      <h2 className="text-lg font-semibold">My applications</h2>
      {apps.length ? apps.map((a) => <div key={String(a._id)} className="card flex justify-between"><span>{a.post?.title}</span><b>{a.status}</b></div>)
        : <p className="card">No applications yet. <Link className="text-blue-600 underline" href="/opportunities">Explore opportunities</Link></p>}</>;
  }
  if (u.role !== "company") return <>{head}<a className="btn" href="/mentors">Open mentor requests</a></>;
  const posts: any[] = await Post.find({ company: u._id }).sort({ createdAt: -1 }).lean();
  const apps: any[] = await Application.find({ company: u._id }).populate("student", "name").lean();
  await demoPeople();
  const rows: any[] = await Talent.find({ visible: true }).populate("user", "name skills sample").limit(100).lean();
  const people = rows.filter((r) => r.user && (!u.guest || r.user.sample)).slice(0, 12);
  return <>{head}<section id="candidates" className="scroll-mt-20 space-y-3"><h2 className="text-lg font-semibold">Candidates</h2><div className="grid gap-3 sm:grid-cols-2">{people.map((r) => <Link key={String(r._id)} href={`/talent/${r.user._id}`} className="card block"><h3 className="font-semibold">{r.user.name} →</h3><p>{r.headline}</p><p className="text-blue-700">{r.user.skills.join(", ")}</p></Link>)}</div></section><p>{u.approved ? "Verified" : "Unverified"} business. {posts.length} posts, {posts.filter((p) => p.deadline > new Date()).length} open, {apps.length} applications.</p>
    <form id="post" action={createPost} className="scroll-mt-20 card grid gap-3 sm:grid-cols-2"><h2 className="text-lg font-semibold sm:col-span-2">Post Opportunity</h2>
      <input name="title" placeholder="Position name, e.g. Web Developer" required /><select name="type"><option>Internship</option><option>Part-time</option><option>Paid Task</option></select>
      <textarea name="description" placeholder="Description" required className="sm:col-span-2" />
      <input name="pay" type="number" min="0" placeholder="Pay in BDT (0 = unpaid internship)" required /><input name="duration" placeholder="Duration" required />
      <input name="district" placeholder="District" required /><select name="workType"><option>Remote</option><option>On-site</option><option>Hybrid</option></select>
      <input name="positions" type="number" min="1" placeholder="How many people needed (e.g. 2)" required />
      <label>Gender<select name="gender"><option value="Any">Any (male or female)</option><option>Female</option><option>Male</option></select></label>
      <div className="grid grid-cols-2 gap-3"><label>Min age<input name="minAge" type="number" min="18" defaultValue={18} /></label><label>Max age<input name="maxAge" type="number" min="18" defaultValue={35} /></label></div><label>Deadline (Asia/Dhaka)<input name="deadline" type="datetime-local" required /></label>
      {["core", "bonus"].map((k) => <fieldset key={k}><legend className="font-semibold capitalize">{k} skills</legend>{SKILLS.map((x) => <label key={x} className="mr-3 inline-block"><input type="checkbox" name={k} value={x} /> {x}</label>)}</fieldset>)}
      <button className="btn">Publish</button></form>
    <h2 id="posts" className="scroll-mt-20 text-lg font-semibold">My posts and applicants</h2>{!posts.length && <p className="card">No posts yet.</p>}
    {posts.map((p) => <section key={String(p._id)} className="card space-y-2"><h3 className="font-semibold">{p.title} ({p.type}, {p.deadline > new Date() ? "Open" : "Closed"})</h3>
      <p>Deadline: {p.deadline.toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })}</p>
      {apps.filter((a) => String(a.post) === String(p._id)).map((a) => <form action={setStatus} key={String(a._id)} className="flex flex-wrap items-center gap-3 border-t pt-2">
        <span className="mr-auto">{a.student?.name}: {a.skills.map((x: any) => `${x.name} (${x.level})`).join(", ")}. <b>{a.status}</b></span>
        <a className="text-blue-600 underline" href={`/api/cv/${a.cvId}`}>Open CV</a><input type="hidden" name="id" value={String(a._id)} />
        <button name="status" value="Shortlisted" className="btn">Shortlist</button><button name="status" value="Rejected" className="cursor-pointer">Reject</button></form>)}
    </section>)}</>;
}
