"use client";
import Link from "next/link";
import { useState } from "react";
import { matchChat } from "@/app/chat-action";

type Msg = { me?: boolean; text: string; jobs?: { id: string; title: string; score: number }[] };

export default function Chat() {
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [q, setQ] = useState("");
  const [gender, setGender] = useState(""), [age, setAge] = useState("");
  const [list, setList] = useState<Msg[]>([{ text: "Hi! আপনার skill লিখুন, আমি মিলিয়ে কাজ খুঁজে দেব।" }]);
  async function send() {
    const text = q.trim();
    if (!text || busy) return;
    setQ(""); setBusy(true); setList((l) => [...l, { me: true, text }]);
    try { const r = await matchChat(text, gender, Number(age)); setList((l) => [...l, r]); }
    catch { setList((l) => [...l, { text: "Something went wrong. Try again." }]); }
    setBusy(false);
  }
  return <div className="fixed bottom-20 right-4 z-40 flex flex-col items-end gap-2 md:bottom-6">
    {open && <section className="card flex w-80 max-w-[90vw] flex-col gap-2 shadow-xl">
      <h2 className="font-semibold">Match Chatbot</h2>
      <div className="max-h-72 space-y-2 overflow-y-auto" aria-live="polite">{list.map((m, i) => <div key={i} className={`whitespace-pre-line rounded-xl p-2 ${m.me ? "ml-8 bg-blue-600 text-white" : "mr-8 bg-slate-100"}`}>{m.text}
        {m.jobs?.map((j) => <Link key={j.id} href={`/match/${j.id}`} className="block text-blue-700 underline">{j.title} ({j.score}%)</Link>)}</div>)}</div>
      <div className="flex gap-2"><select value={gender} onChange={(e) => setGender(e.target.value)} aria-label="Gender"><option value="">Any gender</option><option>Male</option><option>Female</option></select>
        <input type="number" min="18" value={age} onChange={(e) => setAge(e.target.value)} placeholder="Age" aria-label="Age" /></div>
      <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="HTML, CSS, remote..." aria-label="Message" />
      <button className="btn" onClick={send} disabled={busy}>{busy ? "..." : "Send"}</button></section>}
    <button className="cursor-pointer rounded-full bg-blue-600 px-5 py-3 font-semibold text-white shadow-lg" onClick={() => setOpen(!open)}>{open ? "✕" : <>💬<span className="hidden sm:inline"> Match Chat</span></>}</button>
  </div>;
}
