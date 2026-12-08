"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "소개" },
  { href: "/species", label: "어종정보" },
  { href: "/catches", label: "조과기록" },
  { href: "/map", label: "조과 지도" },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <nav
      style={{
        display: "flex",
        gap: 25,
        padding: "18px 24px",
        borderBottom: "1px solid #ddd",
        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
        fontFamily: "Arial",
        fontSize: 25,
        // justifyContent: "center",
        backgroundColor: "rgba(255, 255, 255, 0.5)",
      }}
    >
      {navItems.map((item) => {
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            style={{
              fontWeight: active ? 700 : 400,
              color: active ? "#14213d" : "#000",
              borderBottom: active ? "4px solid #14213d" : "none",
            }}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
