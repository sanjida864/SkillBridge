import "./globals.css";
import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { guestLogin, logout } from "./actions";
import { cookies } from "next/headers";
import Bangla from "@/components/Bangla";
import Shell from "@/components/Shell";
import Chat from "@/components/Chat";
export const metadata = { title: "SkillBridge" };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const u = await currentUser();
  const bn = (await cookies()).get("lang")?.value === "bn", t = (en: string, b: string) => (bn ? b : en);
  const links = [["/", t("Home", "হোম")], ["/feed", t("Feed", "ফিড")], ["/opportunities", t("Opportunities", "সুযোগ")]];
  if (u) links.push(["/dashboard", t("Dashboard", "ড্যাশবোর্ড")]);
  if (u?.role === "student") links.push(["/profile", t("Profile/CV", "প্রোফাইল/CV")], ["/progress", t("Progress", "অগ্রগতি")]);
  if (u?.role === "student" || u?.role === "mentor") links.push(["/mentors", t("Mentors", "মেন্টর")]);
  if (u?.role === "admin") links.push(["/admin/reports", t("Reports", "রিপোর্ট")]);
  if (u?.role === "company" || u?.role === "student") links.push(["/talent", t("Talent Finder", "বিশেষজ্ঞ খুঁজুন")]);
  const icons: Record<string, string> = { "/": "⌂", "/feed": "≋", "/opportunities": "◎", "/dashboard": "▦", "/profile": "☺", "/progress": "◔", "/mentors": "♀", "/talent": "✦", "/admin/reports": "⚑" };
  return (<html lang={bn ? "bn" : "en"}><body data-mode={u?.role === "company" ? "company" : "seeker"}>
    {bn && <Bangla />}<Shell links={links.map(([h, l]) => [h, l, icons[h]])} actions={<>
      {u?.guest && <form action={guestLogin}><input type="hidden" name="as" value={u.role === "company" ? "student" : "company"} /><button className="cursor-pointer rounded-full bg-red-600 px-3 text-sm font-semibold text-white">⇄ {u.role === "company" ? "Job Seeker" : "Company"}</button></form>}
      <a href={`/api/lang?v=${bn ? "en" : "bn"}`}>{bn ? "EN" : "বাংলা"}</a>
      {u ? <><span className="hidden rounded-full bg-blue-50 px-3 py-1 text-blue-700 sm:inline">{u.name}</span><form action={logout}><button className="cursor-pointer">Logout</button></form></>
        : <><Link href="/login/company"><span className="sm:hidden">Company</span><span className="hidden sm:inline">Company Login</span></Link><Link href="/login/student" className="btn">Student<span className="hidden sm:inline"> Login</span></Link></>}</>}>{children}</Shell>
    <Chat />
  </body></html>);
}
