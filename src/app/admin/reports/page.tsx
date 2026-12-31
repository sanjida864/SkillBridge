import { requireRole } from "@/lib/auth";
import { Feed, MentorRequest } from "@/lib/social";
import { feedAction } from "@/app/actions";
export default async function Reports() {
  await requireRole("admin");
  const posts: any[] = await Feed.find({ hidden: false, "reports.0": { $exists: true } }).lean();
  const chats: any[] = await MentorRequest.find({ reported: true }).populate("student mentor", "name").lean();
  return <><h1 className="text-2xl font-bold">Reports</h1>
    {posts.map((p) => <form action={feedAction} key={String(p._id)} className="card space-y-2"><p>{p.content}</p><p>{p.reports.length} reports</p><input type="hidden" name="id" value={String(p._id)} /><button className="btn" name="op" value="hide">Hide</button></form>)}
    {chats.map((c) => <p key={String(c._id)} className="card">Mentorship report: {c.student?.name} and {c.mentor?.name}</p>)}
    {!posts.length && !chats.length && <p className="card">No open reports.</p>}</>;
}
