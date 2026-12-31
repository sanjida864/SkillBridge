"use client";
import { useState } from "react";
import { explain } from "@/app/ai";
export default function Explain({ skill }: { skill: string }) {
  const [text, setText] = useState("");
  return <span className="ml-2"><button type="button" className="cursor-pointer text-blue-700 underline" onClick={async () => { setText("…"); setText(await explain(skill, document.documentElement.lang === "bn").catch(() => "Unavailable. Retry.")); }}>Why?</button><span className="block">{text}</span></span>;
}
