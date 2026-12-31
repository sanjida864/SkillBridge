"use client";
import { useState } from "react";
import { feedback } from "@/app/ai";
export default function Interview({ questions }: { questions: string[] }) {
  const [i, setI] = useState(0), [text, setText] = useState(""), [note, setNote] = useState(""), [busy, setBusy] = useState(false);
  if (i >= questions.length) return <p className="card">Practice complete. Your answers were not saved or shared with the company.</p>;
  return <div className="card space-y-3"><p>Question {i + 1} of {questions.length} (from a question bank)</p><h2 className="text-lg font-semibold">{questions[i]}</h2>
    <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} aria-label="Your answer" />
    {note && <p role="status" className="whitespace-pre-line rounded-xl bg-blue-50 p-3">{note}</p>}
    <button className="btn" disabled={busy || !text.trim()} onClick={async () => {
      if (note) { setI(i + 1); setText(""); setNote(""); return; }
      setBusy(true); setNote(await feedback(questions[i], text, document.documentElement.lang === "bn").catch(() => "Feedback unavailable. Retry.")); setBusy(false);
    }}>{busy ? "Please wait…" : note ? "Next question" : "Get feedback"}</button></div>;
}
