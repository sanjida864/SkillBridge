import { db } from "@/lib/db";
import { demoPeople } from "@/lib/demo";
import { Post, Session, User } from "@/lib/models";

/** Job seekers see the companies. Companies see how many job seekers there are. */
export default async function HomeStats({ role }: { role: "student" | "company" }) {
  await db();
  await demoPeople();
  if (role === "student") {
    const companies: any[] = await User.find({ role: "company", guest: { $ne: true } }).select("name approved").sort({ approved: -1, name: 1 }).limit(30).lean();
    const open: any[] = await Post.find({ deadline: { $gt: new Date() } }).select("company").lean();
    return <section className="space-y-3"><h2 className="text-lg font-semibold">Companies on SkillBridge ({companies.length})</h2>
      <div className="grid gap-3 sm:grid-cols-3">{companies.map((c) => <div key={String(c._id)} className="card"><h3 className="font-semibold">{c.name}</h3><p>{c.approved ? "✓ Verified" : "Unverified"}</p><p>{open.filter((p) => String(p.company) === String(c._id)).length} open posts</p></div>)}</div>
      {!companies.length && <p className="card">No companies yet.</p>}</section>;
  }
  const real = { guest: { $ne: true }, sample: { $ne: true } };
  const online = await Session.distinct("user", { expires: { $gt: new Date() } });
  const [all, seekers, companies, logged] = await Promise.all([User.countDocuments(real), User.countDocuments({ ...real, role: "student" }), User.countDocuments({ ...real, role: "company" }), User.countDocuments({ ...real, _id: { $in: online } })]);
  return <section className="space-y-3"><h2 className="text-lg font-semibold">Platform dashboard</h2>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[["Total users", all], ["Job seekers", seekers], ["Companies", companies], ["Logged in (last 7 days)", logged]].map(([k, v]) => <div key={k} className="rounded-2xl bg-slate-800 p-4 text-white"><p>{k}</p><p className="text-3xl font-bold">{v}</p></div>)}</div></section>;
}
