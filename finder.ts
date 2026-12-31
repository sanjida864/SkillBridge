import { SKILLS, skillsInText } from "./match";
/** AI only turns the request into search words. Without a key, plain rules do it. The ranking is always rule-based. */
export async function searchWords(q: string) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (key) try {
    const res = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", signal: AbortSignal.timeout(8000),
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 1000, messages: [{ role: "user", content: `List up to 8 search keywords (skills or fields) for this hiring request, comma separated, nothing else. Skills we store: ${SKILLS.join(", ")}. Request: ${q}` }] }) });
    const data = await res.json();
    const text: string = data.content?.find((c: any) => c.type === "text")?.text ?? "";
    if (res.ok && text) return { ai: true, words: text.toLowerCase().split(",").map((x) => x.trim()).filter(Boolean) };
  } catch {}
  const stop = ["need", "want", "expert", "person", "someone", "with", "for", "the", "who", "looking", "specialist", "find"];
  const words = q.toLowerCase().split(/[^a-z0-9.+#]+/).filter((x) => x.length > 2 && !stop.includes(x));
  return { ai: false, words: [...new Set([...skillsInText(q).map((x) => x.toLowerCase()), ...words])] };
}
