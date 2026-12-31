import Link from "next/link";
export default function Home() {
  return <><section className="rounded-3xl bg-slate-950 px-6 py-10 text-white md:px-12 md:py-16">
    <h1 className="max-w-xl !text-3xl font-bold md:!text-5xl">Find Your Skill Gap. Get Opportunity Ready.</h1>
    <p className="my-5 max-w-lg text-slate-300">Show your skills, see what is missing, and apply for internships and paid work.</p>
    <div className="flex flex-col gap-3 sm:flex-row"><Link className="btn text-center" href="/profile">Start Skill Check</Link><Link className="rounded-xl border border-white/30 px-5 py-2.5 text-center" href="/opportunities">Explore Opportunities</Link></div></section>
    <h2 className="text-lg font-semibold">How It Works</h2>
    <div className="grid gap-3 sm:grid-cols-3">{[["1. Add skills", "Upload your CV and confirm."], ["2. Close the gap", "Follow a roadmap and show evidence."], ["3. Apply", "Practise, apply and track status."]].map(([a, b]) => <div key={a} className="card"><h3 className="font-semibold">{a}</h3><p>{b}</p></div>)}</div></>;
}
