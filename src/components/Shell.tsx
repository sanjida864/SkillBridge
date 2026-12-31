"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
export default function Shell({ links, actions, children }: { links: string[][]; actions: React.ReactNode; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false), [mini, setMini] = useState(false);
  return <div className="min-h-screen md:flex">
    {open && <button aria-label="Close menu" className="fixed inset-0 z-20 bg-black/50 md:hidden" onClick={() => setOpen(false)} />}
    <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col gap-1 overflow-y-auto bg-slate-950 p-3 text-slate-300 transition-all md:sticky md:top-0 md:h-screen md:translate-x-0 ${mini ? "md:w-20" : ""} ${open ? "" : "invisible -translate-x-full md:visible"}`}>
      <Link href="/" className="mb-4 px-3 text-xl font-bold text-white">{mini ? "SB" : "SkillBridge"}</Link>
      {links.map(([href, label, icon]) => <Link key={href} href={href} title={label} onClick={() => setOpen(false)} aria-current={path === href ? "page" : undefined}
        className={`flex gap-3 rounded-xl px-3 py-2.5 ${path === href ? "bg-blue-600 text-white" : "hover:bg-white/10"}`}><span aria-hidden>{icon}</span><span className={mini ? "md:sr-only" : ""}>{label}</span></Link>)}
      <button className="mt-auto hidden cursor-pointer md:block" onClick={() => setMini(!mini)} aria-label="Collapse sidebar">{mini ? "»" : "« Collapse"}</button>
    </aside>
    <div className="min-w-0 flex-1">
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur">
        <button className="cursor-pointer text-2xl md:hidden" aria-label="Open menu" onClick={() => setOpen(true)}>☰</button>
        <form action="/opportunities" className="hidden max-w-sm flex-1 sm:block"><input name="q" placeholder="Search opportunities" aria-label="Search" /></form>
        <div className="ml-auto flex items-center gap-3">{actions}</div></header>
      <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-4 border-t bg-white pb-[env(safe-area-inset-bottom)] text-center text-xs md:hidden">
        {links.slice(0, 4).map(([href, label, icon]) => <Link key={href} href={href} className={`py-2 ${path === href ? "font-bold text-blue-600" : "text-slate-600"}`}><span aria-hidden className="block text-lg">{icon}</span>{label}</Link>)}</nav>
    </div></div>;
}
