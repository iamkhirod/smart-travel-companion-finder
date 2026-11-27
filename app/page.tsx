"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { MATCHING_WEIGHTS, DEMO_MATCH_EXAMPLES } from "@/lib/matching";

export default function HomePage() {
  const { currentUser, users, trips } = useApp();

  // Find 3 featured fictional travelers (excluding current user)
  const featuredTravelers = users
    .filter((u) => u.id !== currentUser.id)
    .slice(0, 3)
    .map((user) => {
      const trip = trips.find((t) => t.userId === user.id && t.status === "active") || trips.find((t) => t.userId === user.id);
      return { user, trip };
    });

  return (
    <div className="space-y-16 py-4">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-900 text-white p-8 sm:p-12 lg:p-16 shadow-xl">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="relative max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-indigo-200 text-xs font-semibold backdrop-blur-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Decision Support & Heuristic Matching System
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-white">
            Find the right solo travel companion with{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-sky-300 to-emerald-300">
              explainable matching.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
            Solo travel doesn&apos;t mean traveling alone. Our rule-based compatibility engine
            transparently pairs travelers across destinations, overlapping dates, budget tiers,
            interests, and travel styles—showing you exactly <em>why</em> you match.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/discover"
              className="px-6 py-3.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-sm shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>Find a Companion</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>

            <Link
              href="/my-trips"
              className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/15 transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>Manage My Trips</span>
            </Link>
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-slate-400 border-t border-white/10">
            <div className="flex items-center gap-1.5">
              <span className="text-emerald-400 font-bold">✓</span> 100% Deterministic Rules
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-emerald-400 font-bold">✓</span> Transparent Point Breakdown
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-emerald-400 font-bold">✓</span> Local Storage Persistence
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
            Workflow Architecture
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            How the Matching System Works
          </h2>
          <p className="text-sm text-slate-600">
            A transparent four-step process from setting your travel preferences to chatting with confirmed companions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3 relative">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-sm">
              01
            </div>
            <h3 className="font-bold text-slate-900 text-base">Setup Profile</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Define your travel philosophy, budget boundaries, and personal interest tags (photography, hiking, food).
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3 relative">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-sm">
              02
            </div>
            <h3 className="font-bold text-slate-900 text-base">Create Trip</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Post your destination, planned travel dates, itinerary style, and specific trip budget.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3 relative">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-sm">
              03
            </div>
            <h3 className="font-bold text-slate-900 text-base">Explainable Match</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Review candidates scored from 0 to 100 with inspectable points for dates, budget, location, and interests.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3 relative">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-sm">
              04
            </div>
            <h3 className="font-bold text-slate-900 text-base">Connect & Chat</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Send a connection request. Once accepted by both parties, unlock direct messaging to plan activities.
            </p>
          </div>
        </div>
      </section>

      {/* Matching Weights Formula & Academic Foundation */}
      <section className="bg-white rounded-2xl border border-slate-200 p-8 shadow-xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Formal Heuristics
            </span>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              Multi-Criteria Compatibility Formula
            </h2>
            <p className="text-xs text-slate-600 max-w-xl mt-1">
              Compatibility is calculated as a weighted linear combination of 5 normalized similarity metrics.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-200">
              Total Score = 100 Maximum Points
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70 text-center space-y-1">
            <div className="text-2xl font-black text-indigo-600">{MATCHING_WEIGHTS.destination} pts</div>
            <div className="text-xs font-bold text-slate-800">Destination</div>
            <div className="text-[11px] text-slate-500">Exact & regional city token matching</div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70 text-center space-y-1">
            <div className="text-2xl font-black text-indigo-600">{MATCHING_WEIGHTS.dates} pts</div>
            <div className="text-xs font-bold text-slate-800">Dates Overlap</div>
            <div className="text-[11px] text-slate-500">Day-level overlap window intersection</div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70 text-center space-y-1">
            <div className="text-2xl font-black text-indigo-600">{MATCHING_WEIGHTS.interests} pts</div>
            <div className="text-xs font-bold text-slate-800">Interests</div>
            <div className="text-[11px] text-slate-500">Jaccard set similarity on hobby tags</div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70 text-center space-y-1">
            <div className="text-2xl font-black text-indigo-600">{MATCHING_WEIGHTS.budget} pts</div>
            <div className="text-xs font-bold text-slate-800">Budget Range</div>
            <div className="text-[11px] text-slate-500">Min-max interval overlap ratio</div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70 text-center space-y-1">
            <div className="text-2xl font-black text-indigo-600">{MATCHING_WEIGHTS.travelStyle} pts</div>
            <div className="text-xs font-bold text-slate-800">Travel Style</div>
            <div className="text-[11px] text-slate-500">Synergy matrix for travel personas</div>
          </div>
        </div>

        {/* Demo Test Scenarios */}
        <div className="border-t border-slate-200 pt-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Academic Verification Scenarios (High, Medium, Low)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-4 text-xs space-y-2">
              <div className="flex items-center justify-between font-bold text-emerald-900">
                <span>{DEMO_MATCH_EXAMPLES.highMatch.description}</span>
                <span className="px-2 py-0.5 bg-emerald-200/70 text-emerald-800 rounded font-black text-[11px]">90%+</span>
              </div>
              <p className="text-slate-600">{DEMO_MATCH_EXAMPLES.highMatch.scenario}</p>
              <ul className="text-slate-700 space-y-1 list-disc list-inside text-[11px]">
                {DEMO_MATCH_EXAMPLES.highMatch.keyFactors.slice(0, 3).map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>

            <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-4 text-xs space-y-2">
              <div className="flex items-center justify-between font-bold text-amber-900">
                <span>{DEMO_MATCH_EXAMPLES.mediumMatch.description}</span>
                <span className="px-2 py-0.5 bg-amber-200/70 text-amber-800 rounded font-black text-[11px]">55-65%</span>
              </div>
              <p className="text-slate-600">{DEMO_MATCH_EXAMPLES.mediumMatch.scenario}</p>
              <ul className="text-slate-700 space-y-1 list-disc list-inside text-[11px]">
                {DEMO_MATCH_EXAMPLES.mediumMatch.keyFactors.slice(0, 3).map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-100 border border-slate-200 rounded-xl p-4 text-xs space-y-2">
              <div className="flex items-center justify-between font-bold text-slate-800">
                <span>{DEMO_MATCH_EXAMPLES.lowMatch.description}</span>
                <span className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded font-black text-[11px]">&lt;30%</span>
              </div>
              <p className="text-slate-600">{DEMO_MATCH_EXAMPLES.lowMatch.scenario}</p>
              <ul className="text-slate-700 space-y-1 list-disc list-inside text-[11px]">
                {DEMO_MATCH_EXAMPLES.lowMatch.keyFactors.slice(0, 3).map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Fictional Travelers */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Sample Fictional Travelers
            </h2>
            <p className="text-xs text-slate-600">
              Explore profiles available in the prototype dataset.
            </p>
          </div>
          <Link
            href="/discover"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
          >
            <span>View All in Discover</span>
            <span>→</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredTravelers.map(({ user, trip }) => (
            <div
              key={user.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-base shadow-xs ${
                      user.avatarBg || "bg-indigo-600 text-white"
                    }`}
                  >
                    {user.avatar}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">{user.name}</h3>
                    <p className="text-xs text-slate-500">
                      Age {user.age} • {user.location}
                    </p>
                  </div>
                </div>

                {trip ? (
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 text-xs space-y-1.5 mb-3">
                    <div className="flex items-center justify-between font-semibold text-slate-800">
                      <span>Destination:</span>
                      <span className="text-indigo-600">{trip.destination}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Dates:</span>
                      <span>{trip.startDate} → {trip.endDate}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Style:</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-800 font-medium text-[10px]">
                        {trip.travelStyle}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic mb-3">No active trip</p>
                )}

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {user.bio}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex flex-wrap gap-1">
                  {user.interests.slice(0, 2).map((item) => (
                    <span
                      key={item}
                      className="px-2 py-0.5 rounded text-[10px] bg-slate-100 text-slate-700 font-medium"
                    >
                      #{item}
                    </span>
                  ))}
                  {user.interests.length > 2 && (
                    <span className="text-[10px] text-slate-400 self-center">
                      +{user.interests.length - 2}
                    </span>
                  )}
                </div>

                <Link
                  href="/discover"
                  className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs transition-colors"
                >
                  Score Match
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
