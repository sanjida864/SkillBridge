import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { QUIZ } from "@/lib/learn";
import { submitQuiz } from "@/app/growth";
import Coding from "@/components/Coding";
export default async function Verify({ params, searchParams }: any) {
  await requireRole("student");
  const skill = decodeURIComponent((await params).skill), { score } = await searchParams, quiz = QUIZ[skill];
  return <><h1 className="text-2xl font-bold">Skill Lab: {skill}</h1>{score && <p role="status" className="card">Score {score}/5. {Number(score) >= 4 ? "Passed: Assessed." : "Pass mark is 4. Try again."}</p>}
    <Link className="underline" href="/profile">Add GitHub or portfolio evidence</Link>
    {quiz ? <form action={submitQuiz} className="card space-y-4"><input type="hidden" name="skill" value={skill} />
      {quiz.map((q, i) => <fieldset key={i}><legend className="font-semibold">{q[0]}</legend>{q.slice(1).sort().map((o) => <label key={o} className="mr-4"><input type="radio" className="!w-auto" name={`q${i}`} value={o} required /> {o}</label>)}</fieldset>)}
      <button className="btn">Submit answers</button></form> : <p className="card">The quiz for this skill is Planned.</p>}
    {skill === "JavaScript" && <Coding />}</>;
}
