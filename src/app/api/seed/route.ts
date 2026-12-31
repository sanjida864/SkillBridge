import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { Post, User } from "@/lib/models";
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
  return Response.json({ ok: true });
}
