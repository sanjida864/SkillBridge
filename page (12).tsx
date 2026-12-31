import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { Post } from "@/lib/models";
import Interview from "@/components/Interview";
export default async function Page({ params }: any) {
  await requireRole("student");
  const { postId } = await params;
  const p: any = /^[a-f0-9]{24}$/.test(postId) ? await Post.findById(postId).lean() : null;
  if (!p) notFound();
  const s = p.core[0] ?? "your main skill";
  return <><h1 className="text-2xl font-bold">Practice: {p.title}</h1><Interview questions={[`Why do you want the ${p.title} role?`, `Describe a task where you used ${s}.`, `This job says: "${p.description.slice(0, 160)}". How would you start?`, `How would you find and fix a mistake in ${s} work?`, "What would you learn in your first month?"]} /></>;
}
