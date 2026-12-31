"use client";
import { useFormStatus } from "react-dom";

export default function ModeButton({ label, active }: { label: string; active: boolean }) {
  const { pending } = useFormStatus();
  return <button disabled={active || pending} aria-pressed={active}
    className={`w-full rounded-full px-4 py-2 font-semibold transition-all duration-300 ${active ? "bg-slate-900 text-white shadow" : "cursor-pointer text-slate-600 hover:bg-white"}`}>
    {pending ? "Switching…" : label}</button>;
}
