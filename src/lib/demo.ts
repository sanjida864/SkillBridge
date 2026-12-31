import { Post, User } from "./models";
import { Talent } from "./social";

const PEOPLE: [string, string, string[]][] = [
  ["Ayesha", "Frontend web developer", ["HTML", "CSS", "JavaScript", "React"]],
  ["Rafi", "Full stack learner", ["JavaScript", "Node.js", "MongoDB", "Git"]],
  ["Nusrat", "UI designer", ["Figma", "Canva", "HTML", "CSS"]],
  ["Tanvir", "Data and office support", ["Excel", "Data Entry", "SQL"]],
  ["Mim", "Digital marketer", ["Digital Marketing", "Canva", "Communication"]],
  ["Sakib", "Python programmer", ["Python", "SQL", "Git"]],
];

const BIO: Record<string, [string, number]> = { Ayesha: ["Female", 22], Rafi: ["Male", 24], Nusrat: ["Female", 26], Tanvir: ["Male", 21], Mim: ["Female", 23], Sakib: ["Male", 28] };
const JOBS: [string, string[], string[]][] = [
  ["Junior Web Developer", ["HTML", "CSS", "JavaScript"], ["React"]],
  ["Python Intern", ["Python"], ["SQL", "Git"]],
  ["Office Data Assistant", ["Excel", "Data Entry"], ["Communication"]],
  ["Design and Marketing Intern", ["Canva"], ["Figma", "Digital Marketing"]],
];

/** Fictional candidates and sample posts. Safe to call again. */
let last = 0;
export async function demoPeople() {
  if (Date.now() - last < 600_000) return;
  for (const [first, headline, skills] of PEOPLE) {
    const [gender, age] = BIO[first];
    const u: any = await User.findOneAndUpdate({ email: `demo-${first.toLowerCase()}@demo.test` },
      { name: `${first} (demo)`, role: "student", sample: true, skills, gender, age, passwordHash: "-" }, { upsert: true, new: true });
    await Talent.updateOne({ user: u._id }, { headline, visible: true }, { upsert: true });
  }
  last = Date.now();
  const owner: any = await User.findOneAndUpdate({ email: "demo-company@demo.test" },
    { name: "Demo Company (fictional)", role: "company", sample: true, passwordHash: "-" }, { upsert: true, new: true });
  for (const [title, core, bonus] of JOBS) {
    if (await Post.exists({ company: owner._id, title, deadline: { $gt: new Date() } })) continue;
    await Post.updateOne({ company: owner._id, title }, { description: `Sample post for demonstration: ${title}.`, type: "Internship", pay: 5000, duration: "3 months",
      district: "Dhaka", workType: "Remote", core, bonus, positions: 2, gender: "Any", minAge: 18, maxAge: 35, sample: true, deadline: new Date(Date.now() + 60 * 86_400_000) }, { upsert: true });
  }
}
