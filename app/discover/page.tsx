"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";
import { ScoreBadge } from "@/components/ScoreBadge";
import { MatchDetailModal } from "@/components/MatchDetailModal";
import { calculateCompatibility } from "@/lib/matching";
import {
  Trip,
  MatchResult,
  AVAILABLE_INTERESTS,
  AVAILABLE_TRAVEL_STYLES,
} from "@/lib/types";

export default function DiscoverPage() {
  const {
    currentUser,
    users,
    trips,
    userTrips,
    activeTrip,
    selectedTripId,
    setSelectedTripId,
    sendRequest,
    getRequestStatusWith,
    isLoaded,
  } = useApp();

  // Filters state
  const [searchDestination, setSearchDestination] = useState<string>("");
  const [minScoreFilter, setMinScoreFilter] = useState<number>(0);
  const [selectedInterest, setSelectedInterest] = useState<string>("");
  const [selectedStyle, setSelectedStyle] = useState<string>("");
  const [maxBudgetFilter, setMaxBudgetFilter] = useState<number>(10000);
  const [sortBy, setSortBy] = useState<"score" | "date" | "budget">("score");

  // Selected candidate modal state
  const [selectedMatch, setSelectedMatch] = useState<MatchResult | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Success message toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Fallback synthetic reference trip if the user has no trips at all
  const referenceTrip: Trip = useMemo(() => {
    if (activeTrip) return activeTrip;
    return {
      id: "synthetic-trip",
      userId: currentUser.id,
      destination: "Flexible / Global",
      startDate: "2026-10-10",
      endDate: "2026-10-24",
      budgetMin: currentUser.budgetMin,
      budgetMax: currentUser.budgetMax,
      interests: currentUser.interests,
      travelStyle: currentUser.travelStyles[0] || "Cultural",
      description: "General profile matching",
      status: "active",
      createdAt: "2026-09-01T00:00:00Z",
    };
  }, [activeTrip, currentUser]);

  // Compute matches for all candidates (excluding current user)
  const candidateMatches: MatchResult[] = useMemo(() => {
    if (!isLoaded) return [];

    const otherUsers = users.filter((u) => u.id !== currentUser.id);
    const results: MatchResult[] = [];

    otherUsers.forEach((candidate) => {
      // Find candidate's active trips, or any trip
      const candidateTrips = trips.filter(
        (t) => t.userId === candidate.id && t.status === "active"
      );

      // If user has no active trips, check all trips
      const tripsToMatch = candidateTrips.length > 0
        ? candidateTrips
        : trips.filter((t) => t.userId === candidate.id);

      tripsToMatch.forEach((candidateTrip) => {
        const match = calculateCompatibility(referenceTrip, candidate, candidateTrip);
        results.push(match);
      });
    });

    return results;
  }, [users, trips, currentUser.id, referenceTrip, isLoaded]);

  // Apply filters and sorting
  const filteredMatches = useMemo(() => {
    return candidateMatches
      .filter((match) => {
        // Destination filter
        if (searchDestination.trim()) {
          const query = searchDestination.toLowerCase().trim();
          const dest = match.candidateTrip.destination.toLowerCase();
          if (!dest.includes(query)) return false;
        }

        // Min Score filter
        if (match.totalScore < minScoreFilter) {
          return false;
        }

        // Interest filter
        if (selectedInterest) {
          const combined = [
            ...match.candidateTrip.interests,
            ...match.candidateUser.interests,
          ];
          const hasInterest = combined.some(
            (i) => i.toLowerCase() === selectedInterest.toLowerCase()
          );
          if (!hasInterest) return false;
        }

        // Style filter
        if (selectedStyle) {
          if (match.candidateTrip.travelStyle !== selectedStyle) return false;
        }

        // Budget filter
        if (match.candidateTrip.budgetMin > maxBudgetFilter) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "score") {
          return b.totalScore - a.totalScore;
        }
        if (sortBy === "date") {
          return (
            new Date(a.candidateTrip.startDate).getTime() -
            new Date(b.candidateTrip.startDate).getTime()
          );
        }
        if (sortBy === "budget") {
          return a.candidateTrip.budgetMin - b.candidateTrip.budgetMin;
        }
        return 0;
      });
  }, [
    candidateMatches,
    searchDestination,
    minScoreFilter,
    selectedInterest,
    selectedStyle,
    maxBudgetFilter,
    sortBy,
  ]);

  const handleSendRequest = (candidateUserId: string, tripId: string) => {
    const res = sendRequest(candidateUserId, tripId);
    showToast(res.message);
  };

  const handleOpenDetail = (match: MatchResult) => {
    setSelectedMatch(match);
    setIsModalOpen(true);
  };

  const resetFilters = () => {
    setSearchDestination("");
    setMinScoreFilter(0);
    setSelectedInterest("");
    setSelectedStyle("");
    setMaxBudgetFilter(10000);
    setSortBy("score");
  };

  return (
    <div className="space-y-8 py-2">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Header & Active Trip Context Banner */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              Discover Travel Companions
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Explore compatible solo travelers with explainable, factor-by-factor compatibility scoring.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">
              {filteredMatches.length} candidate{filteredMatches.length === 1 ? "" : "s"} found
            </span>
          </div>
        </div>

        {/* Current Active Trip Context Card */}
        <div className="bg-gradient-to-r from-indigo-50 via-slate-50 to-white rounded-2xl border border-indigo-100/80 p-4 sm:p-5 shadow-2xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                  Matching Reference Trip
                </span>
              </div>

              {activeTrip ? (
                <div className="text-sm font-bold text-slate-900 flex flex-wrap items-center gap-2">
                  <span>{activeTrip.destination}</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-600 font-medium text-xs">
                    {activeTrip.startDate} to {activeTrip.endDate}
                  </span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-600 font-medium text-xs">
                    ${activeTrip.budgetMin.toLocaleString()} - ${activeTrip.budgetMax.toLocaleString()}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 text-[11px] font-semibold">
                    {activeTrip.travelStyle}
                  </span>
                </div>
              ) : (
                <div className="text-xs text-amber-800 flex items-center gap-2">
                  <span>No active trip selected. Matching uses your general profile budget & styles.</span>
                  <Link
                    href="/my-trips"
                    className="font-bold underline text-indigo-600 hover:text-indigo-800"
                  >
                    Create or activate a trip →
                  </Link>
                </div>
              )}
            </div>

            {/* Switch Active Trip Dropdown */}
            {userTrips.length > 1 && (
              <div className="flex items-center gap-2 shrink-0">
                <label htmlFor="switch-trip" className="text-xs font-semibold text-slate-600">
                  Switch Trip:
                </label>
                <select
                  id="switch-trip"
                  value={selectedTripId || activeTrip?.id || ""}
                  onChange={(e) => setSelectedTripId(e.target.value)}
                  className="text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 shadow-2xs focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                >
                  {userTrips.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.destination} ({t.startDate}) {t.status === "active" ? "✓" : "(closed)"}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Filter & Refine Matches
          </span>

          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Destination Search */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              Destination
            </label>
            <input
              type="text"
              placeholder="e.g. Kyoto, Tokyo, Bali..."
              value={searchDestination}
              onChange={(e) => setSearchDestination(e.target.value)}
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-800"
            />
          </div>

          {/* Minimum Score Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              Min Score: {minScoreFilter > 0 ? `${minScoreFilter}%+` : "All"}
            </label>
            <select
              value={minScoreFilter}
              onChange={(e) => setMinScoreFilter(Number(e.target.value))}
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-800 bg-white"
            >
              <option value={0}>All Compatibility (0%+)</option>
              <option value={75}>High Match Only (75%+)</option>
              <option value={45}>Medium & High (45%+)</option>
              <option value={30}>At least 30%+</option>
            </select>
          </div>

          {/* Interest Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              Shared Interest
            </label>
            <select
              value={selectedInterest}
              onChange={(e) => setSelectedInterest(e.target.value)}
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-800 bg-white"
            >
              <option value="">Any Interest</option>
              {AVAILABLE_INTERESTS.map((interest) => (
                <option key={interest} value={interest}>
                  {interest}
                </option>
              ))}
            </select>
          </div>

          {/* Travel Style Filter */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              Travel Style
            </label>
            <select
              value={selectedStyle}
              onChange={(e) => setSelectedStyle(e.target.value)}
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-800 bg-white"
            >
              <option value="">Any Style</option>
              {AVAILABLE_TRAVEL_STYLES.map((style) => (
                <option key={style} value={style}>
                  {style}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "score" | "date" | "budget")}
              className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-800 bg-white font-semibold"
            >
              <option value="score">Highest Compatibility</option>
              <option value="date">Earliest Travel Date</option>
              <option value="budget">Lowest Budget</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filteredMatches.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-800">
              No Companions Match Your Filters
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try relaxing your minimum score, clearing the destination search, or resetting the filters.
            </p>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredMatches.map((match) => {
            const { candidateUser, candidateTrip, totalScore, plainLanguageReasons } = match;
            const requestStatus = getRequestStatusWith(candidateUser.id);

            return (
              <div
                key={`${candidateUser.id}-${candidateTrip.id}`}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-5"
              >
                {/* Traveler Header */}
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-black shadow-xs ${
                          candidateUser.avatarBg || "bg-indigo-600 text-white"
                        }`}
                      >
                        {candidateUser.avatar}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900 text-base">
                            {candidateUser.name}
                          </h3>
                          <span className="text-xs text-slate-500 font-medium">
                            • Age {candidateUser.age}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          From {candidateUser.location}
                        </p>
                      </div>
                    </div>

                    <ScoreBadge score={totalScore} size="md" />
                  </div>

                  {/* Trip Details Box */}
                  <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 space-y-2 mb-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">Destination:</span>
                      <span className="font-bold text-slate-900">{candidateTrip.destination}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">Travel Dates:</span>
                      <span className="font-semibold text-slate-800">
                        {candidateTrip.startDate} → {candidateTrip.endDate}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">Budget:</span>
                      <span className="font-semibold text-slate-800">
                        ${candidateTrip.budgetMin.toLocaleString()} - ${candidateTrip.budgetMax.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">Trip Style:</span>
                      <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold text-[11px] border border-indigo-200">
                        {candidateTrip.travelStyle}
                      </span>
                    </div>
                  </div>

                  {/* Bio snippet */}
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-3">
                    {candidateUser.bio}
                  </p>

                  {/* Plain Language Highlights */}
                  <div className="bg-emerald-50/60 border border-emerald-200/70 rounded-xl p-2.5 text-xs text-emerald-950 space-y-1 mb-3">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 block">
                      Why you match:
                    </span>
                    <ul className="space-y-0.5 text-[11px]">
                      {plainLanguageReasons.slice(0, 2).map((r, i) => (
                        <li key={i} className="flex items-center gap-1.5">
                          <span className="text-emerald-600 font-bold">✓</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Interest Chips */}
                  <div className="flex flex-wrap gap-1">
                    {candidateUser.interests.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-medium"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenDetail(match)}
                    className="px-3.5 py-2 text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Score Breakdown
                  </button>

                  <div>
                    {requestStatus === "connected" ? (
                      <Link
                        href="/messages"
                        className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors inline-flex items-center gap-1.5"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        Connected • Chat
                      </Link>
                    ) : requestStatus === "pending" ? (
                      <span className="px-3.5 py-2 text-xs font-semibold text-amber-800 bg-amber-100 rounded-lg inline-flex items-center gap-1.5">
                        <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Request Sent
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSendRequest(candidateUser.id, candidateTrip.id)}
                        className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                        Send Request
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Match Detail Modal */}
      <MatchDetailModal
        match={selectedMatch}
        userTrip={referenceTrip}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSendRequest={(candidateUserId, tripId) => {
          handleSendRequest(candidateUserId, tripId);
          setIsModalOpen(false);
        }}
        requestStatus={selectedMatch ? getRequestStatusWith(selectedMatch.candidateUser.id) : null}
      />
    </div>
  );
}
