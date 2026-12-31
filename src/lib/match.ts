export const SKILLS = ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Node.js", "MongoDB", "SQL", "Python", "Git", "Excel", "Data Entry", "Figma", "Canva", "Communication", "Digital Marketing"] as const;

const PREREQ: Record<string, string[]> = { CSS: ["HTML"], JavaScript: ["HTML"], TypeScript: ["JavaScript"], React: ["JavaScript"], "Node.js": ["JavaScript"] };

export function skillsInText(text: string): string[] {
  return SKILLS.filter((k) => new RegExp(`(^|[^a-z0-9])${k.replace(/[.]/g, "\\.")}($|[^a-z0-9])`, "i").test(text));
}

export function matchScore(core: string[], bonus: string[], have: string[]) {
  const c = [...new Set(core)], b = [...new Set(bonus)].filter((x) => !c.includes(x)), h = new Set(have);
  const matchedCore = c.filter((x) => h.has(x)), matchedBonus = b.filter((x) => h.has(x));
  const missingCore = c.filter((x) => !h.has(x)), missingBonus = b.filter((x) => !h.has(x));
  let score: number | null = null;
  if (c.length && b.length) score = Math.round((70 * matchedCore.length) / c.length + (30 * matchedBonus.length) / b.length);
  else if (c.length) score = Math.round((100 * matchedCore.length) / c.length);
  else if (b.length) score = Math.round((100 * matchedBonus.length) / b.length);
  return { score, matchedCore, matchedBonus, missingCore, missingBonus };
}

/** Rule based: unmet prerequisites first, Core before Bonus. */
export function learningOrder(core: string[], bonus: string[], have: string[]) {
  const done = new Set(have), out: { skill: string; kind: string }[] = [];
  const add = (skill: string, kind: string) => {
    if (done.has(skill)) return;
    done.add(skill);
    for (const p of PREREQ[skill] ?? []) add(p, `needed for ${kind}`);
    out.push({ skill, kind });
  };
  core.forEach((x) => add(x, "Core"));
  bonus.forEach((x) => add(x, "Bonus"));
  return out;
}

export const unlocks = (skill: string) => Object.keys(PREREQ).filter((k) => PREREQ[k].includes(skill));
