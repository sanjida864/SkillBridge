import Link from "next/link";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { Feed } from "@/lib/social";
import { SKILLS } from "@/lib/match";
import { Post } from "@/lib/models";
import { feedAction } from "../actions";
export default async function FeedPage({ searchParams }: any) {
  const { kind, skill, district, remote, saved, e } = await searchParams;
  await db();
  const u = await currentUser();
  const items: any[] = await Feed.find({ hidden: false, ...(kind ? { kind: String(kind) } : {}), ...(skill ? { skill: String(skill) } : {}), ...(district ? { district: String(district) } : {}), ...(remote ? { remote: true } : {}), ...(saved && u ? { saves: u._id } : {}) }).populate("author", "name role").sort({ createdAt: -1 }).limit(30).lean();
  const jobs: any[] = kind || saved ? [] : await Post.find({ deadline: { $gt: new Date() }, ...(skill ? { $or: [{ core: String(skill) }, { bonus: String(skill) }] } : {}), ...(district ? { district: String(district) } : {}), ...(remote ? { workType: "Remote" } : {}) }).sort({ createdAt: -1 }).limit(5).lean();
  const kinds = ["Learning Win", "Event", "Advice", "Update"];
  return <><h1 className="text-2xl font-bold">Opportunity Feed</h1>{e && <p role="alert" className="card">{e}</p>}
    <div className="flex flex-wrap gap-3">{["", ...kinds].map((k) => <Link key={k} className="underline" href={k ? `/feed?kind=${k}` : "/feed"}>{k || "All"}</Link>)}</div>
    <form className="card grid gap-3 sm:grid-cols-4"><select name="skill" defaultValue={skill ?? ""} aria-label="Skill"><option value="">All skills</option>{SKILLS.map((x) => <option key={x}>{x}</option>)}</select>
      <input name="district" placeholder="District" defaultValue={district} /><label><input type="checkbox" name="remote" defaultChecked={!!remote} /> Remote only</label><button className="btn">Filter</button></form>
    <Link className="underline" href="/feed?saved=1">Saved posts</Link>
    {u ? <form action={feedAction} className="card space-y-3"><input type="hidden" name="op" value="post" />
      <select name="kind" aria-label="Type">{kinds.map((k) => <option key={k}>{k}</option>)}</select>
      <textarea name="text" required maxLength={1000} placeholder="Share something. Do not post private information." />
      <label className="block">Add picture (max 1 MB)<input type="file" name="image" accept="image/jpeg,image/png,image/webp" /></label>
      <div className="grid gap-3 sm:grid-cols-2"><select name="skill" aria-label="Skill"><option value="">No skill tag</option>{SKILLS.map((x) => <option key={x}>{x}</option>)}</select><input name="district" placeholder="District" /></div>
      <label className="mr-4"><input type="checkbox" name="remote" /> Remote</label><label><input type="checkbox" name="women" /> Women-focused</label><br /><button className="btn">Post</button></form>
      : <p className="card"><Link className="underline" href="/login/student">Log in</Link> to post.</p>}
    {jobs.map((p) => <article key={String(p._id)} className="card space-y-2"><h2 className="font-semibold">{p.title}</h2><p>{p.pay ? `৳${p.pay}` : "Unpaid"}, apply by {p.deadline.toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka" })}</p><Link className="btn" href={`/match/${p._id}`}>Apply</Link></article>)}
    {items.map((x) => <article key={String(x._id)} className="card space-y-2"><p className="font-semibold">{x.author?.name} ({x.kind})</p><p className="whitespace-pre-line">{x.content}</p>
      {x.image && <img src={x.image} alt="Picture attached to this post" className="max-h-96 w-full rounded-xl object-contain" />}
      {x.comments.map((c: any) => <p key={String(c._id)} className="border-l-2 pl-3"><b>{c.name}:</b> {c.text}</p>)}
      {u && <form action={feedAction} className="flex flex-wrap items-center gap-3"><input type="hidden" name="id" value={String(x._id)} /><button name="op" value="comment" className="sr-only" tabIndex={-1} aria-hidden>Comment</button>
        <button name="op" value="like" className="cursor-pointer">Like ({x.likes.length})</button><button name="op" value="report" className="cursor-pointer">Report</button><button name="op" value="save" className="cursor-pointer">{x.saves?.some((s: any) => String(s) === String(u._id)) ? "Saved" : "Save"}</button>
        {u.role === "admin" && <button name="op" value="hide" className="cursor-pointer text-red-700">Hide ({x.reports.length} reports)</button>}
        <input name="text" aria-label="Comment" placeholder="Write a comment" className="!w-auto flex-1" /><button name="op" value="comment" className="btn">Comment</button></form>}
    </article>)}
    {!items.length && <p className="card">No posts yet.</p>}</>;
}
