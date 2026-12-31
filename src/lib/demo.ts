import { User } from "./models";
import { Talent } from "./social";

const PEOPLE: [string, string, string[]][] = [
  ["Ayesha", "Frontend web developer", ["HTML", "CSS", "JavaScript", "React"]],
  ["Rafi", "Full stack learner", ["JavaScript", "Node.js", "MongoDB", "Git"]],
  ["Nusrat", "UI designer", ["Figma", "Canva", "HTML", "CSS"]],
  ["Tanvir", "Data and office support", ["Excel", "Data Entry", "SQL"]],
  ["Mim", "Digital marketer", ["Digital Marketing", "Canva", "Communication"]],
  ["Sakib", "Python programmer", ["Python", "SQL", "Git"]],
];

/** Fictional candidates, created once. */
export async function demoPeople() {
  if (await User.exists({ email: "demo-sakib@demo.test" })) return;
  for (const [first, headline, skills] of PEOPLE) {
    const u: any = await User.findOneAndUpdate({ email: `demo-${first.toLowerCase()}@demo.test` },
      { name: `${first} (demo)`, role: "student", sample: true, skills, passwordHash: "-" }, { upsert: true, new: true });
    await Talent.updateOne({ user: u._id }, { headline, visible: true }, { upsert: true });
  }
}
