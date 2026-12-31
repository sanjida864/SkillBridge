export default function Loading() {
  return <div role="status" aria-label="Loading" className="animate-pulse space-y-4"><div className="h-8 w-48 rounded-lg bg-slate-200" />
    <div className="grid gap-3 sm:grid-cols-2"><div className="h-28 rounded-2xl bg-slate-200" /><div className="h-28 rounded-2xl bg-slate-200" /></div><div className="h-48 rounded-2xl bg-slate-200" /></div>;
}
