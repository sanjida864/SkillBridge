import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { guestLogin } from "./actions";
export default async function Home() {
  const u = await currentUser();
  return <>{!u && <form action={guestLogin}><button className="w-full cursor-pointer rounded-2xl bg-red-600 px-6 py-5 text-2xl font-bold text-white shadow-lg hover:bg-red-700">👉 Login as Guest (অতিথি হিসেবে দেখুন)</button></form>}<section className="rounded-3xl bg-slate-950 px-6 py-10 text-white md:px-12 md:py-16">
    <h1 className="max-w-xl !text-3xl font-bold md:!text-5xl">Find Your Skill Gap. Get Opportunity Ready.</h1>
    <p className="my-5 max-w-lg text-slate-300">Show your skills, see what is missing, and apply for internships and paid work.</p>
    <div className="flex flex-col gap-3 sm:flex-row"><Link className="btn text-center" href="/profile">Start Skill Check</Link><Link className="rounded-xl border border-white/30 px-5 py-2.5 text-center" href="/opportunities">Explore Opportunities</Link></div></section>
    <h2 className="text-lg font-semibold">How It Works</h2>
    <div className="grid gap-3 sm:grid-cols-3">{[["1. Add skills", "Upload your CV and confirm."], ["2. Close the gap", "Follow a roadmap and show evidence."], ["3. Apply", "Practise, apply and track status."]].map(([a, b]) => <div key={a} className="card"><h3 className="font-semibold">{a}</h3><p>{b}</p></div>)}</div></>;
}
