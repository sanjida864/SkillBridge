import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { Post, User } from "@/lib/models";
import { Attempt, Evidence, Talent } from "@/lib/social";
import { level } from "@/lib/level";
import { invite } from "@/app/talent-actions";
export default async function Profile({ params }: any) {
  const u = await requireRole("company"), { id } = await params;
  const t: any = /^[a-f0-9]{24}$/.test(id) ? await Talent.findOne({ user: id, visible: true }).lean() : null;
  const p: any = t && await User.findById(id).select("name district skills sample").lean();
  if (!p || (u.guest && !p.sample)) notFound();
  const passed = await Attempt.distinct("skill", { student: id, passed: true }) as string[];
  const proof: any[] = await Evidence.find({ student: id }).lean();
  const posts: any[] = await Post.find({ company: u._id, deadline: { $gt: new Date() } }).select("title").lean();
  return <><h1 className="font-bold">{p.name}</h1><p>{t.headline}{p.district ? `, ${p.district}` : ""}</p>
    <section className="card space-y-2"><h2 className="font-semibold">Skills and evidence</h2>{p.skills.map((k: string) => <div key={k}><b>{k}: {level(k, passed, proof.map((x) => x.skill))}</b>
      {proof.filter((x) => x.skill === k).map((x) => <p key={String(x._id)}>{x.link && <a className="underline" href={x.link} target="_blank" rel="noreferrer">Evidence link</a>} {x.note}{x.file?.startsWith("data:image") && <img src={x.file} alt={`${k} evidence`} className="max-h-60 rounded-xl" />}{x.file?.startsWith("data:application/pdf") && <a className="underline" href={x.file} download={`${k}-certificate.pdf`}> Certificate (PDF)</a>}</p>)}</div>)}<p>A link does not prove authorship.</p></section>
    {posts.length ? <form action={invite} className="card flex flex-wrap gap-3"><input type="hidden" name="student" value={id} /><select name="post" aria-label="Post" className="!w-auto">{posts.map((x) => <option key={String(x._id)} value={String(x._id)}>{x.title}</option>)}</select><button className="btn">Invite to apply</button></form> : <a className="card block underline" href="/dashboard">Publish a post to invite this person</a>}</>;
}
