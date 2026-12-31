import mongoose, { Schema } from "mongoose";
const make = (n: string, s: Schema): mongoose.Model<any> => mongoose.models[n] || mongoose.model(n, s);
export const Feed = make("Feed", new Schema({ author: { type: Schema.Types.ObjectId, ref: "User" }, kind: String, content: String, image: String,
  likes: [Schema.Types.ObjectId], saves: [Schema.Types.ObjectId], skill: String, district: String, remote: Boolean, women: Boolean, reports: [Schema.Types.ObjectId], hidden: { type: Boolean, default: false },
  comments: [{ name: String, text: String }] }, { timestamps: true }));
export const Evidence = make("Evidence", new Schema({ student: Schema.Types.ObjectId, skill: String, link: String, note: String, file: String,
  aiScore: Number, aiNote: String, verified: Boolean }, { timestamps: true }));
const id = Schema.Types.ObjectId;
export const Progress = make("Progress", new Schema({ student: id, skill: String, done: [String] }));
export const Attempt = make("Attempt", new Schema({ student: id, skill: String, score: Number, passed: Boolean }, { timestamps: true }));
export const MentorProfile = make("MentorProfile", new Schema({ user: id, expertise: String, slots: String }));
export const MentorRequest = make("MentorRequest", new Schema({ student: { type: id, ref: "User" }, mentor: { type: id, ref: "User" }, topic: String,
  status: { type: String, default: "Pending" }, reported: Boolean, messages: [{ name: String, text: String }] }, { timestamps: true }));
export const Support = make("Support", new Schema({ user: id, district: String, needs: String }));
export const Talent = make("Talent", new Schema({ user: { type: id, ref: "User" }, headline: String, visible: Boolean }));
export const Invite = make("Invite", new Schema({ company: { type: id, ref: "User" }, student: id, post: { type: id, ref: "Post" } }, { timestamps: true }));
export const Practice = make("Practice", new Schema({ student: id }, { timestamps: true }));
