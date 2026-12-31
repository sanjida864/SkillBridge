"use server";
import { currentUser, rateLimit } from "@/lib/auth";
import { Post } from "@/lib/models";
import { demoPeople } from "@/lib/demo";
import { Talent } from "@/lib/social";
import { matchScore, SKILLS, skillsInText } from "@/lib/match";

async function aiSkills(q: string) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", signal: AbortSignal.timeout(8000),
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 1000, messages: [{ role: "user", content: `Which of these skills does the person have or want? Skills: ${SKILLS.join(", ")}. Reply with names only, comma separated. Message: ${q}` }] }) });
    const data = await res.json();
    return res.ok ? skillsInText(String(data.content?.find((c: any) => c.type === "text")?.text ?? "")) : null;
  } catch { return null; }
}

export async function matchChat(message: string, gender = "", age = 0) {
  const u = await currentUser(), q = String(message).slice(0, 500), bn = /[\u0980-\u09FF]/.test(q);
  if (!(await rateLimit(`chat:${u?._id ?? "anon"}`, 60))) return { text: bn ? "একটু পরে আবার চেষ্টা করুন।" : "Too many messages. Try later.", jobs: [] };
  const ai = u && !u.guest ? await aiSkills(q) : null;
  const have = [...new Set([...(ai ?? skillsInText(q)), ...(u?.skills ?? [])])] as string[];
  if (!have.length) return { text: bn ? "আপনি কোন কোন skill পারেন? ইংরেজি নামে লিখুন, যেমন: HTML, CSS, Excel" : "Which skills do you have? For example: HTML, CSS, Excel", jobs: [] };
  await demoPeople();
  if (u?.role === "company") {
    const rows: any[] = await Talent.find({ visible: true }).populate("user", "name skills sample gender age").limit(100).lean();
    const people = rows.map((r) => r.user).filter((p) => p && (!u.guest || p.sample) && (!gender || p.gender === gender) && (!age || p.age === age))
      .map((p) => ({ name: p.name as string, skills: (p.skills as string[]).filter((x) => have.includes(x)), info: [p.gender, p.age].filter(Boolean).join(", ") }))
      .filter((p) => p.skills.length).sort((a, b) => b.skills.length - a.skills.length).slice(0, 3)
      .map((p) => `${p.name}${p.info ? ` (${p.info})` : ""}: ${p.skills.join(", ")}`);
    return { text: people.length ? `${bn ? "মিল থাকা মানুষ" : "Matching people"}:\n${people.join("\n")}` : (bn ? "কাউকে পাওয়া যায়নি।" : "No matching person."), jobs: [] };
  }
  const where: any = { deadline: { $gt: new Date() } };
  if (/remote|রিমোট/i.test(q)) where.workType = "Remote";
  const posts: any[] = await Post.find(where).limit(100).lean();
  const jobs = posts.filter((p) => (!gender || (p.gender ?? "Any") === "Any" || p.gender === gender) && (!age || (age >= (p.minAge ?? 18) && age <= (p.maxAge ?? 60)))).map((p) => ({ id: String(p._id), title: p.title as string, score: matchScore(p.core, p.bonus, have).score ?? 0 }))
    .filter((p) => p.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
  const text = jobs.length ? (bn ? `আপনার skill (${have.join(", ")}) অনুযায়ী সেরা মিল:` : `Best matches for ${have.join(", ")}:`)
    : (bn ? "এখন কোনো মিল পাওয়া যায়নি।" : "No matching open post yet.");
  return { text: `${text}${ai ? " (AI)" : ""}`, jobs };
}
