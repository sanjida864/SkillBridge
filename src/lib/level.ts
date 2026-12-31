export const level = (skill: string, passed: string[], proof: string[]) => passed.includes(skill) ? "Assessed" : proof.includes(skill) ? "Evidence added" : "Claimed";
