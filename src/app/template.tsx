"use client";
import { useEffect } from "react";
export default function Template({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    let button: HTMLElement | null = null, timer = 0;
    const done = () => { button?.removeAttribute("aria-busy"); clearTimeout(timer); watch.disconnect(); };
    const watch = new MutationObserver(done);
    const onSubmit = (e: SubmitEvent) => {
      done();
      button = e.submitter;
      if (!button) return;
      setTimeout(() => {
        button?.setAttribute("aria-busy", "true");
        watch.observe(document.querySelector("main")!, { childList: true, subtree: true, characterData: true });
        timer = window.setTimeout(done, 8000);
      });
    };
    document.addEventListener("submit", onSubmit);
    return () => { done(); document.removeEventListener("submit", onSubmit); };
  }, []);
  return <div className="page space-y-6">{children}</div>;
}
