import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { Progress } from "@/lib/social";
import { resource, topics } from "@/lib/learn";
import { saveProgress } from "@/app/growth";
export default async function Roadmap({ params }: any) {
  const u = await requireRole("student"), skill = decodeURIComponent((await params).skill);
  const row: any = await Progress.findOne({ student: u._id, skill }).lean();
  const list = topics(skill), done: string[] = row?.done ?? [];
  return <><h1 className="text-2xl font-bold">{skill} roadmap</h1><p>{done.length} of {list.length} = {Math.round((done.length / list.length) * 100)}%. Finishing tasks does not verify the skill.</p>
    <form action={saveProgress} className="card space-y-3"><input type="hidden" name="skill" value={skill} />
      {list.map((t) => <label key={t} className="block"><input type="checkbox" name="done" value={t} defaultChecked={done.includes(t)} /> {t}: learn and write one example (about 2 hours)</label>)}
      <button className="btn">Save progress</button></form>
    <a className="card block underline" href={resource(skill)} target="_blank" rel="noreferrer">Open Resource: free {skill} tutorials (web search)</a>
    <Link className="btn" href={`/verify/${encodeURIComponent(skill)}`}>Go to Skill Lab</Link></>;
}
