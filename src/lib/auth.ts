import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { Limit, Session, User } from "./models";

const NAME = "sb_session", WEEK = 7 * 86_400_000;
const hash = (t: string) => createHash("sha256").update(t).digest("hex");

export async function createSession(userId: unknown) {
  await db();
  const token = randomBytes(32).toString("hex"), expires = new Date(Date.now() + WEEK);
  await Session.create({ token: hash(token), user: userId, expires });
  (await cookies()).set(NAME, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires });
}

export async function destroySession() {
  const jar = await cookies(), token = jar.get(NAME)?.value;
  if (token) { await db(); await Session.deleteOne({ token: hash(token) }); }
  jar.delete(NAME);
}

export async function currentUser(): Promise<any> {
  const token = (await cookies()).get(NAME)?.value;
  await db();
  if (!token) return null;
  const s: any = await Session.findOne({ token: hash(token), expires: { $gt: new Date() } }).lean();
  return s ? User.findById(s.user).select("-passwordHash").lean() : null;
}

export async function requireRole(...roles: string[]) {
  const u = await currentUser();
  if (!u) redirect(`/login/${roles[0] ?? "student"}`);
  if (u.guest && (await headers()).get("x-method") === "POST") redirect(`/login/student?e=${encodeURIComponent("Guest mode is view only. Create an account to do this.")}`);
  if (roles.length && !roles.includes(u.role)) redirect("/dashboard");
  return u;
}

/** Fixed window of 15 minutes. Returns false when over the limit. */
export async function rateLimit(key: string, max: number) {
  await db();
  const slot = Math.floor(Date.now() / 900_000);
  const row: any = await Limit.findOneAndUpdate({ key: `${key}:${slot}` },
    { $inc: { count: 1 }, $setOnInsert: { expires: new Date((slot + 1) * 900_000) } }, { upsert: true, new: true });
  return row.count <= max;
}
