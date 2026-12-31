import { requireRole } from "@/lib/auth";
import { Post, User } from "@/lib/models";
import { Feed, MentorProfile, MentorRequest, Support } from "@/lib/social";
import { mentorAction, saveSupport } from "../growth";
export default async function Mentors() {
  const u = await requireRole("student", "mentor"), student = u.role === "student";
  const mentors: any[] = await User.find({ role: "mentor", approved: true }).select("name").lean();
  const profiles: any[] = await MentorProfile.find().lean();
  const reqs: any[] = await MentorRequest.find({ [u.role]: u._id, status: { $ne: "Blocked" } }).populate("student mentor", "name").lean();
  const sp: any = student ? await Support.findOne({ user: u._id }).lean() : null;
  const near: any[] = sp ? await Post.find({ deadline: { $gt: new Date() }, $or: [{ workType: "Remote" }, { district: sp.district }] }).limit(5).lean() : [];
  const events: any[] = await Feed.find({ hidden: false, kind: "Event", women: true }).sort({ createdAt: -1 }).limit(5).lean();
  const mine = profiles.find((p) => String(p.user) === String(u._id));
  return <><h1 className="text-2xl font-bold">Women Mentorship</h1>
    {student ? mentors.map((m) => { const p = profiles.find((x) => String(x.user) === String(m._id));
      return <form action={mentorAction} key={String(m._id)} className="card space-y-2"><h2 className="font-semibold">{m.name}</h2><p>{p?.expertise ?? "Expertise not added"}. Slots: {p?.slots ?? "not listed"}</p>
        <input type="hidden" name="id" value={String(m._id)} /><input name="text" placeholder="What do you need help with?" required /><label className="block"><input type="checkbox" name="adult" required /> I am 18 or older</label><button className="btn" name="op" value="request">Request</button></form>; })
      : <form action={mentorAction} className="card space-y-2"><input name="expertise" placeholder="Expertise" defaultValue={mine?.expertise} /><input name="slots" placeholder="Open slots" defaultValue={mine?.slots} /><button className="btn" name="op" value="profile">Save profile</button></form>}
    {events.length > 0 && <section className="card"><h2 className="font-semibold">Women-focused events</h2>{events.map((v) => <p key={String(v._id)}>{v.content}</p>)}</section>}
    <h2 className="font-semibold">Requests and messages</h2>{!reqs.length && <p className="card">No mentor requests yet.</p>}
    {reqs.map((r) => <form action={mentorAction} key={String(r._id)} className="card space-y-2"><input type="hidden" name="id" value={String(r._id)} />
      <p><b>{student ? r.mentor?.name : r.student?.name}</b>: {r.topic} ({r.status})</p>{r.messages.map((m: any) => <p key={String(m._id)}>{m.name}: {m.text}</p>)}
      {!student && r.status === "Pending" && <p className="flex gap-3"><button className="btn" name="op" value="Accepted">Accept</button><button name="op" value="Declined">Decline</button></p>}
      {r.status === "Accepted" && <p className="flex gap-2"><input name="text" aria-label="Message" /><button className="btn" name="op" value="message">Send</button></p>}
      <p className="flex gap-4"><button name="op" value="report">Report</button><button name="op" value="block">Block</button></p></form>)}
    {student && <form action={saveSupport} className="card space-y-2"><h2 className="font-semibold">Private support profile (optional)</h2><p>Employers never see this. It does not change your score.</p>
      <input name="district" placeholder="District" defaultValue={sp?.district} /><input name="needs" placeholder="Support needed" defaultValue={sp?.needs} /><label className="block"><input type="checkbox" name="optin" defaultChecked={!!sp} /> Use this for recommendations (untick and save to delete)</label><button className="btn">Save</button></form>}
    {near.length > 0 && <section className="card"><h2 className="font-semibold">Nearby and remote for you</h2>{near.map((p) => <a key={String(p._id)} className="block underline" href={`/match/${p._id}`}>{p.title} ({p.district}, {p.workType})</a>)}</section>}</>;
}
