import { currentUser } from "@/lib/auth";
import { Application, Cv } from "@/lib/models";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const u = await currentUser(), { id } = await params;
  if (!u || !/^[a-f0-9]{24}$/.test(id)) return new Response("Not found", { status: 404 });
  const cv: any = await Cv.findById(id);
  const ok = cv && (String(cv.owner) === String(u._id) || (u.role === "company" && (await Application.exists({ cvId: id, company: u._id }))));
  if (!ok) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(cv.data), { headers: { "Content-Type": "application/pdf", "Content-Disposition": "attachment; filename=cv.pdf", "Cache-Control": "private, no-store" } });
}
