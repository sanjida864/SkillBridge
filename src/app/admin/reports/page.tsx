import { requireRole } from "@/lib/auth";
import { Evidence, Feed, MentorRequest } from "@/lib/social";
import { User } from "@/lib/models";
import { verifyEvidence } from "@/app/profile-actions";
import { feedAction } from "@/app/actions";
export default async function Reports() {
  await requireRole("admin");
  const posts: any[] = await Feed.find({ hidden: false, "reports.0": { $exists: true } }).lean();
  const chats: any[] = await MentorRequest.find({ reported: true }).populate("student mentor", "name").lean();
  const certs: any[] = await Evidence.find({ file: { $nin: ["", null] } }).sort({ verified: 1, createdAt: -1 }).limit(30).lean();
  const owners: any[] = await User.find({ _id: { $in: certs.map((x) => x.student) } }).select("name").lean();
  return <><h1 className="text-2xl font-bold">Reports</h1>
    {posts.map((p) => <form action={feedAction} key={String(p._id)} className="card space-y-2"><p>{p.content}</p><p>{p.reports.length} reports</p><input type="hidden" name="id" value={String(p._id)} /><button className="btn" name="op" value="hide">Hide</button></form>)}
    {chats.map((c) => <p key={String(c._id)} className="card">Mentorship report: {c.student?.name} and {c.mentor?.name}</p>)}
    {!posts.length && !chats.length && <p className="card">No open reports.</p>}
    <h2 className="text-lg font-semibold">Certificates to verify</h2><p className="text-sm">Confirm with the issuer before you press Verify.</p>
    {certs.map((x) => <form action={verifyEvidence} key={String(x._id)} className="card space-y-2"><p><b>{owners.find((o) => String(o._id) === String(x.student))?.name}</b>: {x.skill}. {x.note}</p>
      {x.file.startsWith("data:image") ? <img src={x.file} alt="Certificate" className="max-h-72 rounded-xl" /> : <a className="underline" href={x.file} download="certificate.pdf">Download PDF</a>}
      <p>{typeof x.aiScore === "number" ? `AI check: ${x.aiScore}%. ${x.aiNote}` : "Not checked by AI."}</p>
      <input type="hidden" name="id" value={String(x._id)} /><input type="hidden" name="value" value={x.verified ? "0" : "1"} /><button className="btn">{x.verified ? "Remove verification" : "Verify"}</button></form>)}</>;
}
