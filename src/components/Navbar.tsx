"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#f9f7f4]/95 backdrop-blur-sm shadow-sm border-b border-[#e7e2db]"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center">
          <Image
            src="/made_by_me_logo_transparent.png"
            alt="Made by Me"
            width={120}
            height={48}
            className={`h-10 w-auto object-contain transition-all duration-300 ${
              scrolled ? "brightness-0" : "brightness-0 invert"
            }`}
            priority
          />
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {(["Gallerij", "Over mij", "Contact"] as const).map((item) => (
            <Link
              key={item}
              href={item === "Gallerij" ? "/" : `/#${item.toLowerCase().replace(" ", "")}`}
              className={`text-sm transition-colors tracking-wide uppercase ${
                scrolled
                  ? "text-[#78716c] hover:text-[#1c1917]"
                  : "text-white/80 hover:text-white"
              }`}
            >
              {item}
            </Link>
          ))}
          <Link
            href="/admin/login"
            className={`text-sm border px-4 py-1.5 rounded-sm transition-colors tracking-wide uppercase ${
              scrolled
                ? "border-[#1c1917] text-[#1c1917] hover:bg-[#1c1917] hover:text-white"
                : "border-white/60 text-white hover:bg-white/10"
            }`}
          >
            Login
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          className={`md:hidden p-2 transition-colors ${
            scrolled ? "text-[#78716c]" : "text-white"
          }`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          <div className="w-6 flex flex-col gap-1.5">
            <span
              className={`block h-0.5 bg-current transition-all duration-300 ${menuOpen ? "rotate-45 translate-y-2" : ""}`}
            />
            <span
              className={`block h-0.5 bg-current transition-all duration-300 ${menuOpen ? "opacity-0" : ""}`}
            />
            <span
              className={`block h-0.5 bg-current transition-all duration-300 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`}
            />
          </div>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-[#f9f7f4] border-t border-[#e7e2db] px-5 py-5 flex flex-col gap-1">
          {[
            { label: "Gallerij", href: "/" },
            { label: "Over mij", href: "/#over" },
            { label: "Contact", href: "/#contact" },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-sm text-[#78716c] hover:text-[#1c1917] transition-colors tracking-wide uppercase py-3 border-b border-[#e7e2db]"
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/admin/login"
            className="mt-3 text-sm border border-[#1c1917] text-[#1c1917] px-4 py-3 rounded-sm hover:bg-[#1c1917] hover:text-white transition-colors tracking-wide uppercase text-center"
            onClick={() => setMenuOpen(false)}
          >
            Login
          </Link>
        </div>
      )}
    </nav>
  );
}
