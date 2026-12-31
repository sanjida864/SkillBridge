import { requireRole } from "@/lib/auth";
import { SKILLS } from "@/lib/match";
import { Evidence } from "@/lib/social";
import { addEvidence, saveSkills, uploadCv } from "../actions";
export default async function Profile({ searchParams }: any) {
  const u = await requireRole("student"), { e, s } = await searchParams;
  const have = new Set([...(u.skills ?? []), ...String(s ?? "").split(",")]);
  const proof: any[] = await Evidence.find({ student: u._id }).lean();
  return <><h1 className="text-2xl font-bold">Profile / CV</h1>{e && <p role="status" className="card">{e}</p>}
    <form action={uploadCv} className="card space-y-3"><p>{u.cvId ? "A CV is saved." : "No CV yet."}</p>
      <input type="file" name="cv" accept="application/pdf" required />
      <label className="block"><input type="checkbox" name="consent" required /> Save my CV. It is shared only with companies I apply to.</label>
      <button className="btn">Upload CV</button></form>
    <form action={saveSkills} className="card space-y-3"><h2 className="font-semibold">Confirm your skills</h2>
      <div>{SKILLS.map((x) => <label key={x} className="mr-4 inline-block py-1"><input type="checkbox" name="skills" value={x} defaultChecked={have.has(x)} /> {x}</label>)}</div>
      <button className="btn">Save skills</button></form>
    <form action={addEvidence} className="card space-y-3"><h2 className="font-semibold">Add evidence</h2>
      <select name="skill" aria-label="Skill">{(u.skills ?? []).map((x: string) => <option key={x}>{x}</option>)}</select>
      <input name="link" type="url" placeholder="https:// GitHub or portfolio link" required /><textarea name="note" placeholder="What did you do yourself?" required />
      <button className="btn">Add evidence</button>
      {proof.map((x) => <p key={String(x._id)}>{x.skill}: <a className="underline" href={x.link}>Evidence added</a>. {x.note}</p>)}</form></>;
}
