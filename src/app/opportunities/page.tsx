import Link from "next/link";
import { demoPeople } from "@/lib/demo";
import { db } from "@/lib/db";
import { Post } from "@/lib/models";
import { SKILLS } from "@/lib/match";
export default async function Explore({ searchParams }: any) {
  const { q = "", type = "", skill = [], district = "", remote } = await searchParams;
  const esc = (v: string) => String(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const where: any = {};
  if (q) where.title = new RegExp(esc(q), "i");
  if (type) where.type = String(type);
  const picked = [skill].flat().map(String).filter(Boolean);
  if (picked.length) where.$or = [{ core: { $in: picked } }, { bonus: { $in: picked } }];
  if (district) where.district = new RegExp(esc(district), "i");
  if (remote) where.workType = "Remote";
  await db();
  await demoPeople();
  const posts: any[] = await Post.find(where).populate("company", "name approved").sort({ deadline: -1 }).limit(50).lean();
  return <><h1 className="text-2xl font-bold">Opportunities</h1>
    <form className="card grid gap-3 sm:grid-cols-3"><input name="q" placeholder="Search title" defaultValue={q} />
      <select name="type" defaultValue={type}><option value="">All types</option><option>Internship</option><option>Part-time</option><option>Paid Task</option></select>
      <fieldset className="sm:col-span-3"><legend className="font-semibold">Skills (choose one or more)</legend>{SKILLS.map((x) => <label key={x} className="mr-4 inline-block py-1"><input type="checkbox" name="skill" value={x} defaultChecked={picked.includes(x)} /> {x}</label>)}</fieldset>
      <input name="district" placeholder="District" defaultValue={district} /><label><input type="checkbox" name="remote" defaultChecked={!!remote} /> Remote only</label><button className="btn">Filter</button></form>
    <div className="grid gap-4 sm:grid-cols-2">{posts.map((p) => <article key={String(p._id)} className="card space-y-1">
      <h2 className="text-lg font-semibold">{p.title}{p.sample && " (Sample)"}</h2>
      <p>{p.company?.name}: {p.company?.approved ? "✓ Verified" : "Unverified"}</p>
      <p>{p.type}, {p.pay ? `৳${p.pay}` : "Unpaid"}, {p.district}, {p.workType}</p>
      <p>Deadline: {p.deadline.toLocaleDateString("en-GB", { timeZone: "Asia/Dhaka" })} ({p.deadline > new Date() ? "Open" : "Closed"})</p>
      <p>Gender: {p.gender ?? "Any"}, Age: {p.minAge ?? 18}–{p.maxAge ?? 60}</p>
      <p>Core: {p.core.join(", ")}<br />Bonus: {p.bonus.join(", ") || "none"}</p>
      <Link className="btn" href={`/match/${p._id}`}>Check Match</Link></article>)}</div>
    {!posts.length && <p className="card">No results. Clear the filters and try again.</p>}</>;
}
