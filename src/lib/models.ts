import mongoose, { Schema } from "mongoose";

const make = (n: string, s: Schema): mongoose.Model<any> => mongoose.models[n] || mongoose.model(n, s);
const id = Schema.Types.ObjectId;

export const User = make("User", new Schema({
  name: String, email: { type: String, unique: true, lowercase: true }, passwordHash: String,
  role: { type: String, enum: ["student", "company", "mentor", "admin"] },
  approved: { type: Boolean, default: false }, skills: [String], cvId: { type: id, ref: "Cv" }, district: String, guest: Boolean, sample: Boolean, gender: String, age: Number,
  photo: String, bio: String, phone: String, education: String, work: String, website: String,
}, { timestamps: true }));

export const Post = make("Post", new Schema({
  company: { type: id, ref: "User", index: true }, title: String, description: String, type: String, pay: Number,
  duration: String, district: String, workType: String, core: [String], bonus: [String], positions: Number, gender: String, minAge: Number, maxAge: Number,
  deadline: { type: Date, index: true }, sample: Boolean,
}, { timestamps: true }));

const application = new Schema({
  post: { type: id, ref: "Post" }, student: { type: id, ref: "User" }, company: { type: id, ref: "User", index: true },
  cvId: { type: id, ref: "Cv" }, skills: [{ _id: false, name: String, level: String }],
  status: { type: String, enum: ["Applied", "Shortlisted", "Rejected"], default: "Applied" },
}, { timestamps: true });
application.index({ post: 1, student: 1 }, { unique: true });
export const Application = make("Application", application);

export const Cv = make("Cv", new Schema({ owner: { type: id, ref: "User" }, filename: String, data: Buffer }, { timestamps: true }));

export const Session = make("Session", new Schema({ token: { type: String, unique: true }, user: id, expires: { type: Date, expires: 0 } }));

export const Limit = make("Limit", new Schema({ key: { type: String, unique: true }, count: Number, expires: { type: Date, expires: 0 } }));
