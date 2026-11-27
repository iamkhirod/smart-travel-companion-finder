"use client";

import React from "react";
import Link from "next/link";
import { MatchResult, Trip, RequestStatus } from "@/lib/types";
import { ScoreBadge } from "./ScoreBadge";
import { MATCHING_WEIGHTS } from "@/lib/matching";

interface MatchDetailModalProps {
  match: MatchResult | null;
  userTrip: Trip | null;
  isOpen: boolean;
  onClose: () => void;
  onSendRequest: (candidateUserId: string, tripId: string) => void;
  requestStatus: RequestStatus | null;
  isSelf?: boolean;
}

export function MatchDetailModal({
  match,
  userTrip,
  isOpen,
  onClose,
  onSendRequest,
  requestStatus,
  isSelf,
}: MatchDetailModalProps) {
  if (!isOpen || !match) return null;

  const { candidateUser, candidateTrip, totalScore, breakdown, plainLanguageReasons } = match;

  const factors = [
    {
      key: "destination",
      title: "Destination Similarity",
      weight: MATCHING_WEIGHTS.destination,
      factor: breakdown.destination,
      icon: (
        <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      key: "dates",
      title: "Date Overlap & Compatibility",
      weight: MATCHING_WEIGHTS.dates,
      factor: breakdown.dates,
      icon: (
        <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      key: "interests",
      title: "Shared Interests (Jaccard Index)",
      weight: MATCHING_WEIGHTS.interests,
      factor: breakdown.interests,
      icon: (
        <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      key: "budget",
      title: "Budget Range Overlap",
      weight: MATCHING_WEIGHTS.budget,
      factor: breakdown.budget,
      icon: (
        <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      key: "travelStyle",
      title: "Travel Style Synergy",
      weight: MATCHING_WEIGHTS.travelStyle,
      factor: breakdown.travelStyle,
      icon: (
        <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
    >
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close dialog"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black shadow-md ${
                  candidateUser.avatarBg || "bg-indigo-600 text-white"
                }`}
              >
                {candidateUser.avatar}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 id="match-detail-title" className="text-xl font-bold text-white">
                    {candidateUser.name}
                  </h2>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-white/20 text-slate-100 font-medium">
                    Age {candidateUser.age}
                  </span>
                </div>
                <p className="text-xs text-indigo-200 flex items-center gap-1 mt-0.5">
                  <span>Home: {candidateUser.location}</span>
                  <span>•</span>
                  <span>Style: {candidateTrip.travelStyle}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-col items-start sm:items-end">
              <span className="text-xs text-slate-300 font-medium uppercase tracking-wider mb-1">
                Compatibility Rating
              </span>
              <ScoreBadge score={totalScore} size="lg" />
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Plain-Language Explanation Summary */}
          <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-900 mb-2 flex items-center gap-1.5">
              <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Explainable Compatibility Insights
            </h3>
            <ul className="space-y-1.5 text-xs text-indigo-950">
              {plainLanguageReasons.map((reason, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-indigo-600 font-bold">•</span>
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Factor Breakdown with Progress Bars */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Factor Breakdown (Multi-Criteria Heuristic Scoring)
            </h3>
            <div className="space-y-4">
              {factors.map(({ key, title, weight, factor, icon }) => (
                <div key={key} className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center gap-2 font-semibold text-slate-800">
                      {icon}
                      <span>{title}</span>
                    </div>
                    <div className="font-bold text-slate-900">
                      <span className="text-indigo-600">{factor.score}</span>
                      <span className="text-slate-400 font-normal"> / {weight} pts</span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-200 rounded-full h-2 mb-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        factor.percentage >= 70
                          ? "bg-emerald-500"
                          : factor.percentage >= 40
                          ? "bg-amber-500"
                          : "bg-slate-400"
                      }`}
                      style={{ width: `${Math.min(100, factor.percentage)}%` }}
                    />
                  </div>

                  <p className="text-xs text-slate-600 font-medium">
                    {factor.details}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Trip Comparison Table */}
          <div className="border border-slate-200 rounded-xl p-4 bg-white">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Side-by-Side Trip Comparison
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="font-bold text-slate-700 block mb-1">Your Trip</span>
                {userTrip ? (
                  <div className="space-y-1 text-slate-600">
                    <p><strong className="text-slate-900">Destination:</strong> {userTrip.destination}</p>
                    <p><strong className="text-slate-900">Dates:</strong> {userTrip.startDate} → {userTrip.endDate}</p>
                    <p><strong className="text-slate-900">Budget:</strong> ${userTrip.budgetMin} - ${userTrip.budgetMax}</p>
                    <p><strong className="text-slate-900">Style:</strong> {userTrip.travelStyle}</p>
                  </div>
                ) : (
                  <p className="text-slate-400 italic">No active trip selected</p>
                )}
              </div>

              <div className="bg-indigo-50/50 p-3 rounded-lg border border-indigo-100">
                <span className="font-bold text-indigo-900 block mb-1">{candidateUser.name}&apos;s Trip</span>
                <div className="space-y-1 text-slate-600">
                  <p><strong className="text-slate-900">Destination:</strong> {candidateTrip.destination}</p>
                  <p><strong className="text-slate-900">Dates:</strong> {candidateTrip.startDate} → {candidateTrip.endDate}</p>
                  <p><strong className="text-slate-900">Budget:</strong> ${candidateTrip.budgetMin} - ${candidateTrip.budgetMax}</p>
                  <p><strong className="text-slate-900">Style:</strong> {candidateTrip.travelStyle}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Candidate Bio & Interests */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              About {candidateUser.name}
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
              {candidateUser.bio}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {candidateUser.interests.map((interest) => (
                <span
                  key={interest}
                  className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-700 rounded-md text-[11px] font-medium"
                >
                  #{interest}
                </span>
              ))}
            </div>
          </div>

          {/* Academic Prototype Disclaimer */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-amber-900 text-xs leading-relaxed flex items-start gap-2.5">
            <svg className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <strong>Academic Disclaimer:</strong> This score estimates travel preference similarity
              based on rule-based heuristics (destination, dates, budget, interests, and style). It is a
              decision-support aid for solo travelers and does not guarantee personal safety or interpersonal rapport.
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            Close
          </button>

          {!isSelf && (
            <div>
              {requestStatus === "connected" ? (
                <Link
                  href="/messages"
                  className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors inline-flex items-center gap-1.5"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  Connected • Open Messages
                </Link>
              ) : requestStatus === "pending" ? (
                <span className="px-4 py-2 text-xs font-semibold text-amber-800 bg-amber-100 rounded-lg inline-flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Request Pending
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onSendRequest(candidateUser.id, candidateTrip.id)}
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                  Send Connection Request
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
