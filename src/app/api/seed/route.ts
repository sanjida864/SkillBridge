import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { Post, User } from "@/lib/models";
import { Attempt, Evidence, MentorProfile, Talent } from "@/lib/social";
export async function GET(req: Request) {
  const { SEED_KEY, DEMO_PASSWORD = "", ADMIN_PASSWORD = "" } = process.env;
  if (!SEED_KEY || new URL(req.url).searchParams.get("key") !== SEED_KEY) return new Response("Forbidden", { status: 403 });
  if (DEMO_PASSWORD.length < 8 || ADMIN_PASSWORD.length < 12) return new Response("Set demo passwords", { status: 400 });
  await db();
  const ids: any = {};
  for (const role of ["student", "company", "mentor", "admin"]) {
    const u: any = await User.findOneAndUpdate({ email: `${role}@demo.test` }, { name: `Demo ${role} (fictional)`, role, approved: true, passwordHash: await bcrypt.hash(role === "admin" ? ADMIN_PASSWORD : DEMO_PASSWORD, 10) }, { upsert: true, new: true });
    ids[role] = u._id;
  }
  await Post.updateOne({ company: ids.company, title: "Junior Web Intern" }, { description: "Build simple web pages with our team.", type: "Internship", pay: 5000, duration: "3 months", district: "Dhaka", workType: "Remote", core: ["HTML", "CSS", "JavaScript"], bonus: ["React"], positions: 2, deadline: new Date(Date.now() + 30 * 86_400_000), sample: true }, { upsert: true });
  const rafi: any = await User.findOneAndUpdate({ email: "rafi@demo.test" }, { name: "Rafi Hasan (fictional)", role: "student", district: "Dhaka", skills: ["JavaScript", "React"], passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10) }, { upsert: true, new: true });
  await Talent.updateOne({ user: rafi._id }, { headline: "Junior Front-end Developer", visible: true }, { upsert: true });
  await Attempt.updateOne({ student: rafi._id, skill: "JavaScript" }, { score: 5, passed: true }, { upsert: true });
  await Evidence.updateOne({ student: rafi._id, skill: "React" }, { link: "https://github.com/", note: "Fictional demo evidence." }, { upsert: true });
  await MentorProfile.updateOne({ user: ids.mentor }, { expertise: "Public speaking, communication, career guidance", slots: "Friday 4 PM (demo)" }, { upsert: true });
  return Response.json({ ok: true });
}
