"use server";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { User } from "@/lib/models";
import { Attempt, MentorProfile, MentorRequest, Progress, Support } from "@/lib/social";
import { QUIZ, topics } from "@/lib/learn";
const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim().slice(0, 500);

export async function saveProgress(f: FormData) {
  const u = await requireRole("student"), skill = s(f, "skill");
  const done = f.getAll("done").map(String).filter((t) => topics(skill).includes(t));
  await Progress.updateOne({ student: u._id, skill }, { done }, { upsert: true });
  redirect(`/roadmap/${encodeURIComponent(skill)}`);
}
export async function submitQuiz(f: FormData) {
  const u = await requireRole("student"), skill = s(f, "skill"), quiz = QUIZ[skill];
  if (!quiz) redirect("/progress");
  const score = quiz.filter((q, i) => s(f, `q${i}`) === q[1]).length;
  await Attempt.create({ student: u._id, skill, score, passed: score >= 4 });
  redirect(`/verify/${encodeURIComponent(skill)}?score=${score}`);
}
export async function saveSupport(f: FormData) {
  const u = await requireRole("student");
  if (f.get("optin")) await Support.updateOne({ user: u._id }, { district: s(f, "district"), needs: s(f, "needs") }, { upsert: true });
  else await Support.deleteOne({ user: u._id });
  redirect("/mentors");
}
export async function mentorAction(f: FormData) {
  const u = await requireRole("student", "mentor"), op = s(f, "op"), id = s(f, "id"), text = s(f, "text");
  const mine = { _id: id, [u.role]: u._id };
  if (op === "profile" && u.role === "mentor") await MentorProfile.updateOne({ user: u._id }, { expertise: s(f, "expertise"), slots: s(f, "slots") }, { upsert: true });
  if (op === "request" && u.role === "student" && f.get("adult") && (await User.exists({ _id: id, role: "mentor", approved: true })) && !(await MentorRequest.exists({ student: u._id, mentor: id })))
    await MentorRequest.create({ student: u._id, mentor: id, topic: text });
  if ((op === "Accepted" || op === "Declined") && u.role === "mentor") await MentorRequest.updateOne({ ...mine, status: "Pending" }, { status: op });
  if (op === "message" && text) await MentorRequest.updateOne({ ...mine, status: "Accepted" }, { $push: { messages: { name: u.name, text } } });
  if (op === "block") await MentorRequest.updateOne(mine, { status: "Blocked" });
  if (op === "report") await MentorRequest.updateOne(mine, { reported: true });
  redirect("/mentors");
}
