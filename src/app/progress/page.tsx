import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { Attempt, Progress } from "@/lib/social";
import { topics } from "@/lib/learn";
export default async function Page() {
  const u = await requireRole("student");
  const rows: any[] = await Progress.find({ student: u._id }).lean(), tries: any[] = await Attempt.find({ student: u._id }).sort({ createdAt: -1 }).lean();
  return <><h1 className="text-2xl font-bold">Progress</h1><h2 className="font-semibold">Skills and roadmaps</h2>
    {(u.skills ?? []).concat(rows.map((r) => r.skill).filter((x) => !u.skills?.includes(x))).map((x: string) => { const n = rows.find((r) => r.skill === x)?.done.length ?? 0;
      return <Link key={x} href={`/roadmap/${encodeURIComponent(x)}`} className="card block">{x}: {n} of {topics(x).length}<progress className="block w-full" value={n} max={topics(x).length} /></Link>; })}
    <h2 className="font-semibold">Assessments</h2>{tries.map((t) => <p key={String(t._id)} className="card">{t.skill}: {t.score}/5 ({t.passed ? "Assessed" : "not passed"})</p>)}{!tries.length && <p className="card">No assessments yet.</p>}
    <p>Interview practice is private and not saved.</p></>;
}
