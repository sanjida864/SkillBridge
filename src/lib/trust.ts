/** Verification score out of 100. It shows how much is supported, not that a document is genuine. */
export function trustScore(u: any, proof: any[], passed: string[]) {
  const filled = [u.photo, u.bio, u.phone, u.education, u.cvId, u.skills?.length].filter(Boolean).length;
  const skills: string[] = u.skills ?? [];
  const checked = proof.filter((x) => typeof x.aiScore === "number");
  const parts = [
    { label: "Profile information", got: filled * 5, max: 30 },
    { label: "Skill quiz passed", got: skills.length ? Math.round((30 * skills.filter((k) => passed.includes(k)).length) / skills.length) : 0, max: 30 },
    { label: "AI certificate check", got: checked.length ? Math.round((checked.reduce((n, x) => n + x.aiScore, 0) / checked.length) * 0.2) : 0, max: 20 },
    { label: "Certificate verified by admin", got: proof.some((x) => x.verified) ? 20 : 0, max: 20 },
  ];
  return { total: parts.reduce((n, p) => n + p.got, 0), parts };
}
