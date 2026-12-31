import mongoose from "mongoose";

const g = globalThis as unknown as { mongo?: Promise<typeof mongoose> };

export async function db() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  g.mongo ??= mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 }).catch((e) => { g.mongo = undefined; throw e; });
  return g.mongo;
}
