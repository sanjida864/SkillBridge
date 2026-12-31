"use client";
export default function Error({ reset }: { reset: () => void }) {
  return <div className="card space-y-3"><p role="alert">Something went wrong. Check your connection and try again.</p><button className="btn" onClick={reset}>Retry</button></div>;
}
