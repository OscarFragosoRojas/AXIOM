"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { AxiomLogo } from "./axiom-brand";

interface PortfolioNavbarProps {
  activeSection: "projects" | "team";
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  primaryAction: ReactNode;
}

export function PortfolioNavbar({
  activeSection,
  search,
  onSearchChange,
  searchPlaceholder,
  primaryAction,
}: PortfolioNavbarProps) {
  return (
    <header className="sticky top-4 z-30 flex flex-wrap items-center justify-between gap-3 rounded-full border border-[rgba(229,229,229,0.14)] bg-[#161616]/90 px-4 py-2 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <Link href="/" className="transition hover:opacity-90">
          <AxiomLogo />
        </Link>
        <span className="hidden h-4 w-px bg-[rgba(229,229,229,0.14)] sm:inline-block" />
        <nav
          aria-label="Portfolio sections"
          className="flex items-center gap-1 rounded-full border border-[rgba(229,229,229,0.1)] bg-[#0a0a0a]/80 p-1"
        >
          <Link
            href="/"
            className={`relative rounded-full px-3.5 py-1 text-xs font-medium transition ${
              activeSection === "projects"
                ? "border border-[#6b62f2]/50 bg-[#1f1f1f] text-[#ededed]"
                : "border border-transparent text-[#b2b2b2] hover:text-[#ededed]"
            }`}
          >
            Projects
          </Link>
          <Link
            href="/team"
            className={`relative rounded-full px-3.5 py-1 text-xs font-medium transition ${
              activeSection === "team"
                ? "border border-[#6b62f2]/50 bg-[#1f1f1f] text-[#ededed]"
                : "border border-transparent text-[#b2b2b2] hover:text-[#ededed]"
            }`}
          >
            Team
          </Link>
        </nav>
      </div>

      <div className="relative min-w-[200px] flex-1 max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#686868]" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full rounded-full border border-[rgba(229,229,229,0.14)] bg-[#0a0a0a]/80 py-1.5 pl-9 pr-4 text-xs text-[#ededed] placeholder:text-[#686868] focus:border-[rgba(229,229,229,0.3)] focus:outline-none"
        />
      </div>

      <div className="flex items-center gap-2">{primaryAction}</div>
    </header>
  );
}
