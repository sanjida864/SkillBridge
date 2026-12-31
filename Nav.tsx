"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
export default function Nav({ links }: { links: string[][] }) {
  const path = usePathname();
  return <div className="flex gap-1 overflow-x-auto md:flex-col">{links.map(([href, label]) =>
    <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
      className={`whitespace-nowrap rounded-lg px-3 py-2 ${path === href ? "bg-blue-600 font-semibold text-white" : "hover:bg-blue-50"}`}>{label}</Link>)}</div>;
}
