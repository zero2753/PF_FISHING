"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "소개" },
  { href: "/species", label: "어종정보" },
  { href: "/catches", label: "낚시앨범" },
  { href: "/map", label: "조과 지도" },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <nav
      style={{
        display: "flex",
        gap: 16,
        padding: "12px 24px",
        borderBottom: "1px solid #ddd",
      }}
    >
      {navItems.map((item) => {
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            style={{ fontWeight: active ? 700 : 400 }}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
