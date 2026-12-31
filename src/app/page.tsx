import Link from "next/link";
import ModeButton from "@/components/ModeButton";
import HomeStats from "@/components/HomeStats";
import { currentUser } from "@/lib/auth";
import { guestLogin } from "./actions";

const MODES = {
  student: {
    hero: "bg-slate-950", accent: "bg-blue-600 hover:bg-blue-700", badge: "Job Seeker / Intern",
    title: "Find Your Skill Gap. Get Opportunity Ready.", text: "Show your skills, see what is missing, and apply for internships and paid work.",
    buttons: [["Start Skill Check", "/profile"], ["Find Jobs", "/opportunities"]],
    cards: [["1. Add skills", "Upload your CV and confirm.", "/profile"], ["2. Close the gap", "Follow a roadmap and show evidence.", "/progress"], ["3. Apply", "Practise, apply and track status.", "/opportunities"]],
  },
  company: {
    hero: "bg-gradient-to-br from-teal-900 to-emerald-700", accent: "bg-amber-500 hover:bg-amber-600", badge: "Company Owner",
    title: "Find the Right Person.", text: "Post an opportunity, discover skilled people, and review your applicants.",
    buttons: [["Post Opportunity", "/dashboard#post"], ["Find People", "/talent"]],
    cards: [["1. Post a role", "Add skills, pay and deadline.", "/dashboard#post"], ["2. See candidates", "Browse people and their skills.", "/dashboard#candidates"], ["3. Review and decide", "Shortlist or reject applicants.", "/dashboard#posts"]],
  },
};

export default async function Home() {
  const u = await currentUser();
  const role = u?.role === "company" ? "company" : "student", m = MODES[role];
  const switchable = u && (u.role === "company" || u.role === "student");
  return <div key={role} className="mode-in space-y-6">
    {!u && <form action={guestLogin}><button className="w-full cursor-pointer rounded-2xl bg-red-600 px-6 py-5 text-2xl font-bold text-white shadow-lg transition hover:bg-red-700">👉 Login as Guest (অতিথি হিসেবে দেখুন)</button></form>}
    {switchable && <div className="space-y-1 text-center">
      <div className="mx-auto grid max-w-md grid-cols-2 gap-1 rounded-full bg-slate-200 p-1">
        {([["student", "🎓 Job Seeker"], ["company", "🏢 Company"]] as const).map(([as, label]) => <form key={as} action={guestLogin}><input type="hidden" name="as" value={as} /><ModeButton label={label} active={role === as} /></form>)}</div>
      {!u.guest && <form action={guestLogin} className="text-sm text-slate-600">Switching logs you out and opens a demo guest view. <input type="hidden" name="as" value={role} /><button className="cursor-pointer underline">Guest view of this mode</button></form>}</div>}
    <section className={`rounded-3xl px-6 py-10 text-white md:px-12 md:py-16 ${m.hero}`}>
      <p className="mb-3 w-fit rounded-full bg-white/15 px-3 py-1 text-sm">{m.badge}</p>
      <h1 className="max-w-xl !text-3xl font-bold md:!text-5xl">{m.title}</h1>
      <p className="my-5 max-w-lg text-white/80">{m.text}</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link className={`rounded-xl px-5 py-2.5 text-center font-semibold transition ${m.accent}`} href={m.buttons[0][1]}>{m.buttons[0][0]}</Link>
        <Link className="rounded-xl border border-white/30 px-5 py-2.5 text-center transition hover:bg-white/10" href={m.buttons[1][1]}>{m.buttons[1][0]}</Link>
        {u && <Link className="px-3 py-2.5 text-center underline" href="/dashboard">My Dashboard</Link>}</div></section>
    <h2 className="text-lg font-semibold">How It Works</h2>
    <div className="grid gap-3 sm:grid-cols-3">{m.cards.map(([title, text, href]) => <Link key={title} href={href} className="card block transition hover:-translate-y-1"><h3 className="font-semibold">{title} →</h3><p>{text}</p></Link>)}</div>
    <HomeStats role={role} />
  </div>;
}
