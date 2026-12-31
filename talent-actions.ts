"use server";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { Post } from "@/lib/models";
import { Invite, Talent } from "@/lib/social";
export async function saveTalent(f: FormData) {
  const u = await requireRole("student");
  await Talent.updateOne({ user: u._id }, { headline: String(f.get("headline") ?? "").slice(0, 200), visible: !!f.get("visible") }, { upsert: true });
  redirect("/talent");
}
export async function invite(f: FormData) {
  const u = await requireRole("company");
  const student = String(f.get("student")), post = String(f.get("post"));
  if ((await Post.exists({ _id: post, company: u._id, deadline: { $gt: new Date() } })) && (await Talent.exists({ user: student, visible: true })))
    await Invite.updateOne({ student, post }, { company: u._id }, { upsert: true });
  redirect("/talent?sent=1");
}
