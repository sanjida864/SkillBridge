"use client";
import { useState } from "react";
export default function Coding() {
  const [code, setCode] = useState("function sum(list) {\n  \n}"), [out, setOut] = useState("");
  function run() {
    const src = `onmessage=(e)=>{try{const f=new Function(e.data+";return sum")();postMessage(f([1,2,3])===6&&f([])===0?"Sample tests passed":"Tests failed")}catch(x){postMessage(String(x))}}`;
    const worker = new Worker(URL.createObjectURL(new Blob([src])));
    const timer = setTimeout(() => { worker.terminate(); setOut("Time limit reached"); }, 2000);
    worker.onmessage = (e) => { clearTimeout(timer); setOut(e.data); worker.terminate(); };
    worker.postMessage(code);
  }
  return <section className="card space-y-3"><h2 className="font-semibold">Coding challenge (prototype check, does not change your level)</h2><p>Return the sum of the numbers in a list.</p>
    <textarea rows={6} className="font-mono" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Your code" /><button className="btn" onClick={run}>Run tests</button><p role="status">{out}</p></section>;
}
