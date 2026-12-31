export async function GET(req: Request) {
  const v = new URL(req.url).searchParams.get("v") === "bn" ? "bn" : "en";
  return new Response(null, { status: 303, headers: { Location: req.headers.get("referer") ?? "/", "Set-Cookie": `lang=${v}; Path=/; Max-Age=31536000; SameSite=Lax` } });
}
