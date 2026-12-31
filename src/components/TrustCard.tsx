export default function TrustCard({ score }: { score: { total: number; parts: { label: string; got: number; max: number }[] } }) {
  return <section className="card space-y-2"><h2 className="font-semibold">Verification score: {score.total}%</h2>
    <div className="h-3 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-blue-600" style={{ width: `${score.total}%` }} /></div>
    {score.parts.map((p) => <p key={p.label} className="flex justify-between text-sm"><span>{p.label}</span><span>{p.got}/{p.max}</span></p>)}
    <p className="text-sm text-slate-600">This score does not prove that a certificate is genuine.</p></section>;
}
