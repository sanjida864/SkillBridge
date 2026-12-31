import { notFound } from "next/navigation";
import { login, register } from "@/app/actions";
export default async function Login({ params, searchParams }: any) {
  const { role } = await params, { e } = await searchParams;
  if (!["student", "company", "mentor", "admin"].includes(role)) notFound();
  const form = (action: any, label: string, isNew = false) => (
    <form action={action} className="card space-y-3"><h2 className="text-lg font-semibold">{label}</h2>
      <input type="hidden" name="role" value={role} />
      {isNew && <input name="name" placeholder="Name" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" minLength={8} required />
      <button className="btn">{label}</button></form>);
  return (<div className="mx-auto max-w-sm space-y-4"><h1 className="text-2xl font-bold capitalize">{role} account</h1>
    {e && <p role="alert" className="card">{e}</p>}{form(login, "Log in")}
    {(role === "student" || role === "company") && form(register, "Create account", true)}</div>);
}
