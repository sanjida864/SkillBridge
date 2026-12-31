"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { extractText, getDocumentProxy } from "unpdf";
import { db } from "@/lib/db";
import { Application, Cv, Post, User } from "@/lib/models";
import { createSession, destroySession, rateLimit, requireRole } from "@/lib/auth";
import { Attempt, Evidence, Feed } from "@/lib/social";
import { SKILLS, skillsInText } from "@/lib/match";

const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const skills = (f: FormData, k: string) => f.getAll(k).map(String).filter((x) => (SKILLS as readonly string[]).includes(x));
const fail = (path: string, msg: string): never => redirect(`${path}?e=${encodeURIComponent(msg)}`);

export async function login(f: FormData) {
  const role = s(f, "role"), email = s(f, "email").toLowerCase(), path = `/login/${role}`;
  if (!(await rateLimit(`login:${email}`, 10))) fail(path, "Too many attempts. Try again later.");
  await db();
  const u: any = await User.findOne({ email, role });
  if (!u || !(await bcrypt.compare(s(f, "password"), u.passwordHash))) fail(path, "Wrong email or password.");
  await createSession(u._id);
  redirect("/dashboard");
}
export async function register(f: FormData) {
  const role = s(f, "role"), name = s(f, "name"), email = s(f, "email").toLowerCase(), pw = s(f, "password"), path = `/login/${role}`;
  if (role !== "student" && role !== "company") fail(path, "Registration is not open for this role.");
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || pw.length < 8) fail(path, "Enter a name, valid email and 8+ character password.");
  if (!(await rateLimit(`register:${email}`, 5))) fail(path, "Too many attempts.");
  await db();
  if (await User.exists({ email })) fail(path, "This email is already registered.");
  const u: any = await User.create({ name, email, role, passwordHash: await bcrypt.hash(pw, 10) });
  await createSession(u._id);
  redirect("/dashboard");
}
export async function guestLogin(f: FormData) {
  await db();
  const role = s(f, "as") === "company" ? "company" : "student";
  const email = role === "company" ? "guest-company@demo.test" : "guest@demo.test";
  const u: any = await User.findOneAndUpdate({ email }, { name: role === "company" ? "Guest Company" : "Guest Job Seeker", role, guest: true, passwordHash: "-" }, { upsert: true, new: true });
  await createSession(u._id);
  redirect("/");
}
export async function logout() { await destroySession(); redirect("/"); }

export async function createPost(f: FormData) {
  const u = await requireRole("company");
  const type = s(f, "type"), pay = Number(s(f, "pay")), positions = Number(s(f, "positions"));
  const deadline = new Date(s(f, "deadline") + ":00+06:00");
  if (["title", "description", "district", "duration"].some((k) => !s(f, k)) || !skills(f, "core").length ||
    !Number.isInteger(positions) || positions < 1 || !(deadline.getTime() > Date.now()) ||
    !(pay >= 0) || (type !== "Internship" && pay <= 0))
    fail("/dashboard", "Check all fields: paid work needs pay, deadline must be in the future, pick a core skill.");
  const gender = ["Male", "Female"].includes(s(f, "gender")) ? s(f, "gender") : "Any";
  const minAge = Number(s(f, "minAge")) || 18, maxAge = Number(s(f, "maxAge")) || 60;
  if (minAge < 18 || maxAge < minAge) fail("/dashboard", "Age must be 18 or more, and maximum cannot be below minimum.");
  await Post.create({ gender, minAge, maxAge, company: u._id, type, pay, positions, deadline, title: s(f, "title"), description: s(f, "description"),
    district: s(f, "district"), duration: s(f, "duration"), workType: s(f, "workType"), core: skills(f, "core"), bonus: skills(f, "bonus") });
  fail("/dashboard", "Published.");
}
export async function uploadCv(f: FormData) {
  const u = await requireRole("student");
  const file = f.get("cv") as File;
  if (!f.get("consent")) fail("/profile", "Consent is required to save your CV.");
  if (!file?.size || file.size > 2_000_000) fail("/profile", "Choose a PDF under 2 MB.");
  const data = Buffer.from(await file.arrayBuffer());
  if (data.subarray(0, 5).toString() !== "%PDF-") fail("/profile", "Only PDF files are allowed.");
  let found: string[] = [];
  try { found = skillsInText((await extractText(await getDocumentProxy(new Uint8Array(data)), { mergePages: true })).text); } catch {}
  const cv: any = await Cv.create({ owner: u._id, filename: file.name, data });
  await User.updateOne({ _id: u._id }, { cvId: cv._id });
  redirect(`/profile?s=${encodeURIComponent(found.join(","))}&e=${encodeURIComponent(found.length ? "CV saved. Confirm your skills below." : "CV saved. No skills read; select them manually.")}`);
}
export async function saveSkills(f: FormData) {
  const u = await requireRole("student");
  await User.updateOne({ _id: u._id }, { skills: skills(f, "skills") });
  fail("/profile", "Skills saved as Claimed.");
}
export async function apply(f: FormData) {
  const u = await requireRole("student");
  const id = s(f, "post");
  const post: any = /^[a-f0-9]{24}$/.test(id) ? await Post.findById(id) : null;
  if (!post) redirect("/opportunities");
  const path = `/match/${id}`;
  if (post.deadline <= new Date()) fail(path, "This post is closed.");
  if (!u.cvId || !u.skills?.length) fail(path, "Upload your CV and confirm skills first.");
  if (!f.get("confirm")) fail(path, "Confirm that your CV will be shared.");
  const proof = await Evidence.distinct("skill", { student: u._id });
  const passed = await Attempt.distinct("skill", { student: u._id, passed: true });
  await Application.init();
  try {
    await Application.create({ post: id, student: u._id, company: post.company, cvId: u.cvId, skills: u.skills.map((name: string) => ({ name, level: passed.includes(name) ? "Assessed" : proof.includes(name) ? "Evidence added" : "Claimed" })) });
  } catch (e: any) { if (e.code === 11000) fail(path, "You already applied."); throw e; }
  fail("/dashboard", "Application submitted.");
}
export async function setStatus(f: FormData) {
  const u = await requireRole("company");
  const status = s(f, "status");
  if (status === "Shortlisted" || status === "Rejected") await Application.updateOne({ _id: s(f, "id"), company: u._id }, { status });
  redirect("/dashboard");
}
export async function approve(f: FormData) {
  await requireRole("admin");
  await User.updateOne({ _id: s(f, "id"), role: { $in: ["company", "mentor"] } }, { approved: s(f, "value") === "1" });
  redirect("/dashboard");
}
export async function addEvidence(f: FormData) {
  const u = await requireRole("student");
  const skill = s(f, "skill"), link = s(f, "link"), note = s(f, "note").slice(0, 500);
  const up = f.get("file") as File | null;
  let file = "";
  if (up?.size) {
    if (up.size > 1_000_000) fail("/profile", "File must be under 1 MB.");
    const data = Buffer.from(await up.arrayBuffer()), head = data.subarray(0, 5).toString("hex");
    const type = head.startsWith("ffd8ff") ? "image/jpeg" : head.startsWith("89504e47") ? "image/png" : head === "255044462d" ? "application/pdf" : "";
    if (!type) fail("/profile", "Only JPG, PNG or PDF files are allowed.");
    file = `data:${type};base64,${data.toString("base64")}`;
  }
  if (!u.skills?.includes(skill) || !note || (link ? !/^https:\/\/\S+$/.test(link) : !file)) fail("/profile", "Pick a saved skill, add an HTTPS link or a file, and describe your contribution.");
  await Evidence.create({ student: u._id, skill, link, note, file });
  fail("/profile", "Evidence added. A link does not prove authorship.");
}
export async function feedAction(f: FormData) {
  const u = await requireRole("student", "company", "mentor", "admin");
  if (!(await rateLimit(`feed:${u._id}`, 60))) fail("/feed", "Slow down and try again later.");
  const op = s(f, "op"), id = s(f, "id"), text = s(f, "text").slice(0, 1000);
  let image = "";
  const file = f.get("image") as File | null;
  if (op === "post" && file?.size) {
    if (file.size > 1_000_000) fail("/feed", "Picture must be under 1 MB.");
    const data = Buffer.from(await file.arrayBuffer()), head = data.subarray(0, 12).toString("hex");
    const type = head.startsWith("ffd8ff") ? "jpeg" : head.startsWith("89504e47") ? "png" : head.startsWith("52494646") && head.endsWith("57454250") ? "webp" : "";
    if (!type) fail("/feed", "Only JPG, PNG or WEBP pictures are allowed.");
    image = `data:image/${type};base64,${data.toString("base64")}`;
  }
  if (op === "post" && text) await Feed.create({ image, author: u._id, kind: s(f, "kind"), content: text, skill: s(f, "skill"), district: s(f, "district"), remote: !!f.get("remote"), women: !!f.get("women") });
  if (op === "save") await Feed.updateOne({ _id: id }, { $addToSet: { saves: u._id } });
  if (op === "like") await Feed.updateOne({ _id: id }, { $addToSet: { likes: u._id } });
  if (op === "comment" && text) await Feed.updateOne({ _id: id }, { $push: { comments: { name: u.name, text } } });
  if (op === "report") await Feed.updateOne({ _id: id }, { $addToSet: { reports: u._id } });
  if (op === "hide" && u.role === "admin") await Feed.updateOne({ _id: id }, { hidden: true });
  redirect("/feed");
}
