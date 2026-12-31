import InApp from "@/components/InApp";
import { requireRole } from "@/lib/auth";
import { SKILLS } from "@/lib/match";
import { Attempt, Evidence } from "@/lib/social";
import { trustScore } from "@/lib/trust";
import TrustCard from "@/components/TrustCard";
import { checkCertificate, saveProfile } from "../profile-actions";
import { Cv } from "@/lib/models";
import { addEvidence, saveSkills, uploadCv } from "../actions";
export default async function Profile({ searchParams }: any) {
  const u = await requireRole("student"), { e, s, saved } = await searchParams;
  const have = new Set([...(u.skills ?? []), ...String(s ?? "").split(",")]);
  const proof: any[] = await Evidence.find({ student: u._id }).lean();
  const cv: any = u.cvId ? await Cv.findById(u.cvId).select("filename").lean() : null;
  const passed = await Attempt.distinct("skill", { student: u._id, passed: true }) as string[];
  return <><h1 className="text-2xl font-bold">Profile / CV</h1>{e && <p role="status" className="card">{e}</p>}
    <p className="text-sm">Signed in as <b>{u.email}</b></p>
    <InApp />
    <TrustCard score={trustScore(u, proof, passed)} />
    <form action={saveProfile} className="card grid gap-3 sm:grid-cols-2"><h2 className="font-semibold sm:col-span-2">About me</h2>
      {u.photo && <img src={u.photo} alt="Profile photo" className="size-28 rounded-full object-cover sm:col-span-2" />}
      <label className="block sm:col-span-2">Profile photo (JPG or PNG, max 500 KB)<input type="file" name="photo" accept="image/jpeg,image/png" /></label>
      <input name="name" placeholder="Name" defaultValue={u.name} required /><input name="phone" placeholder="Phone (not shown to companies)" defaultValue={u.phone} />
      <input name="district" placeholder="District" defaultValue={u.district} /><input name="age" type="number" min="18" placeholder="Age (optional)" defaultValue={u.age ?? ""} />
      <select name="gender" defaultValue={u.gender ?? ""} aria-label="Gender"><option value="">Gender (optional)</option><option>Female</option><option>Male</option></select>
      <input name="website" type="url" placeholder="GitHub / LinkedIn / portfolio link" defaultValue={u.website} />
      <textarea name="bio" placeholder="About you" defaultValue={u.bio} className="sm:col-span-2" />
      <textarea name="education" placeholder="Education" defaultValue={u.education} /><textarea name="work" placeholder="Work experience" defaultValue={u.work} />
      <button className="btn">Save profile</button></form>
    <form action={uploadCv} className="card space-y-3"><p>{cv ? <>✅ Saved CV: <b>{cv.filename}</b> <a className="underline" href={`/api/cv/${u.cvId}`}>Download</a></> : "No CV yet."}</p>
      <input type="file" name="cv" accept=".pdf,application/pdf" required />
      <label className="block"><input type="checkbox" name="consent" required /> Save my CV. It is shared only with companies I apply to.</label>
      <button className="btn">Upload CV</button></form>
    <form id="skills" key={(u.skills ?? []).join()} action={saveSkills} className="card space-y-3"><h2 className="font-semibold">Confirm your skills</h2>
      <div>{SKILLS.map((x) => <label key={x} className="mr-4 inline-block py-1"><input type="checkbox" name="skills" value={x} defaultChecked={have.has(x)} /> {x}</label>)}</div>
      {saved ? <p role="status" className="rounded-xl bg-green-100 p-3 font-semibold text-green-800">✅ Saved: {(u.skills ?? []).join(", ") || "nothing ticked"}</p> : <p>Press Save skills, or the ticked skills are not saved.</p>}<button className="btn">Save skills</button></form>
    <form action={addEvidence} className="card space-y-3"><h2 className="font-semibold">Add evidence</h2>
      <select name="skill" aria-label="Skill">{(u.skills ?? []).map((x: string) => <option key={x}>{x}</option>)}</select>
      <input name="link" type="url" placeholder="https:// link (not needed if you add a file)" />
      <label className="block">Certificate or photo (JPG, PNG, PDF, max 1 MB)<input type="file" name="file" accept="image/jpeg,image/png,application/pdf" /></label><textarea name="note" placeholder="What did you do yourself?" required />
      <p className="text-sm">An admin may open your file to verify it.</p><button className="btn">Add evidence</button>
      {proof.map((x) => <p key={String(x._id)}>{x.skill}: {x.link && <a className="underline" href={x.link}>Link</a>} {x.note}{x.file?.startsWith("data:image") && <img src={x.file} alt={`${x.skill} evidence`} className="max-h-60 rounded-xl" />}{x.file?.startsWith("data:application/pdf") && <a className="underline" href={x.file} download={`${x.skill}-certificate.pdf`}> Certificate (PDF)</a>}</p>)}</form>
    {proof.some((x) => x.file) && <section className="card space-y-3"><h2 className="font-semibold">Check certificates</h2><p className="text-sm">Pressing the button sends that file to an AI service (Anthropic).</p>
      {proof.filter((x) => x.file).map((x) => <form action={checkCertificate} key={String(x._id)} className="border-t pt-2"><input type="hidden" name="id" value={String(x._id)} />
        <p><b>{x.skill}</b>: {x.note} {x.verified && "✅ Admin verified"}</p>{typeof x.aiScore === "number" && <p>AI check: {x.aiScore}%. {x.aiNote}</p>}<button className="btn">Check with AI</button></form>)}</section>}</>;
}
