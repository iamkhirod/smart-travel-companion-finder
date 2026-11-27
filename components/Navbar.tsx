"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";

export function Navbar() {
  const pathname = usePathname();
  const {
    currentUser,
    users,
    setCurrentUserId,
    requests,
    currentUserId,
    isLoaded,
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Calculate pending incoming requests count for current user
  const pendingIncomingCount = requests.filter(
    (r) => r.toUserId === currentUserId && r.status === "pending"
  ).length;

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/discover", label: "Discover" },
    { href: "/my-trips", label: "My Trips" },
    {
      href: "/requests",
      label: "Requests",
      badge: pendingIncomingCount > 0 ? pendingIncomingCount : undefined,
    },
    { href: "/messages", label: "Messages" },
    { href: "/profile", label: "My Profile" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              className="flex items-center gap-2.5 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 rounded-lg py-1 px-1.5"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white flex items-center justify-center shadow-sm shrink-0">
                <svg
                  className="w-5 h-5 shrink-0"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <span className="font-extrabold text-base tracking-tight text-slate-900 block leading-tight">
                  TravelCompanion
                </span>
                <span className="text-[10px] font-medium text-indigo-600 block leading-none">
                  Smart Match Engine
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav
            aria-label="Main Navigation"
            className="hidden md:flex items-center gap-1 lg:gap-2"
          >
            {navLinks.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-3 py-2 text-sm font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                    isActive
                      ? "text-indigo-600 bg-indigo-50/80 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                  }`}
                >
                  {link.label}
                  {link.badge !== undefined && (
                    <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[11px] font-bold leading-none text-white bg-rose-600 rounded-full animate-pulse">
                      {link.badge}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-indigo-600 rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Demo User Switcher */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-100/80 hover:bg-slate-100 p-1.5 pl-2.5 rounded-xl border border-slate-200 transition-colors">
              <span className="text-xs font-medium text-slate-500 hidden sm:inline">
                Demo User:
              </span>
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  currentUser?.avatarBg || "bg-indigo-600 text-white"
                }`}
              >
                {currentUser?.avatar || "U"}
              </div>

              {isLoaded ? (
                <select
                  aria-label="Switch Demo User Account"
                  value={currentUserId}
                  onChange={(e) => setCurrentUserId(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-slate-800 pr-1 py-0.5 focus:outline-hidden cursor-pointer"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.location.split(",")[0]})
                      {u.id === "user-alex" || u.id === "user-priya" ? " ★" : ""}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="text-xs text-slate-600">Loading...</span>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-hidden"
              aria-label="Toggle navigation menu"
            >
              <svg
                className="w-6 h-6"
                width="24"
                height="24"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {mobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-4 space-y-1 shadow-lg animate-in slide-in-from-top-2 duration-150">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 px-3 py-1">
            Navigation
          </div>
          {navLinks.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  isActive
                    ? "text-indigo-600 bg-indigo-50"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span>{link.label}</span>
                {link.badge !== undefined && (
                  <span className="px-2 py-0.5 text-xs font-bold leading-none text-white bg-rose-600 rounded-full">
                    {link.badge} pending
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
