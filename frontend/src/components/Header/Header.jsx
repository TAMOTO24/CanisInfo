"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const pages = [
  { to: "/", label: "Home", icon: "home" },
  { to: "/info", label: "About us", icon: "info" },
  { to: "/breeds", label: "Breeds", icon: "breeds" },
];

function NavIcon({ icon }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icon === "home" && (
        <>
          <path d="m3 11 9-8 9 8" />
          <path d="M5.5 10v10h13V10M9.5 20v-7h5v7" />
        </>
      )}
      {icon === "info" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </>
      )}
      {icon === "breeds" && (
        <>
          <path d="M7 13c2-3 3-4 5-4s3 1 5 4c3 4 0 7-3 6-1.5-.5-2.5-.5-4 0-3 1-6-2-3-6Z" />
          <ellipse cx="5" cy="8" rx="2" ry="2.8" transform="rotate(-25 5 8)" />
          <ellipse cx="10" cy="5" rx="2" ry="2.8" />
          <ellipse cx="15" cy="5" rx="2" ry="2.8" />
          <ellipse cx="20" cy="9" rx="2" ry="2.8" transform="rotate(25 20 9)" />
        </>
      )}
    </svg>
  );
}

export default function Header() {
  const pathname = usePathname();
  return (
    <header
      className={`manga-header site-header ${pathname === "/" ? "home-header" : ""}`}
    >
      <Link href="/" className="site-brand" aria-label="CanisInfo home">
        <img src="/IMG/logo/canisinfo_face.png" alt="" />
        <span>CANISINFO</span>
      </Link>
      <nav className="site-nav" aria-label="Main navigation">
        {pages.map((page) => (
          <Link
            key={page.to}
            href={page.to}
            className="nav-link"
            aria-label={page.label}
            aria-current={pathname === page.to ? "page" : undefined}
          >
            <NavIcon icon={page.icon} />
            <span>{page.label}</span>
          </Link>
        ))}
      </nav>
    </header>
  );
}
