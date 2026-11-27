import React from "react";
import Link from "next/link";
import { MATCHING_WEIGHTS } from "@/lib/matching";

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand & Purpose */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                TC
              </div>
              <span className="font-bold text-white text-sm">
                Smart Travel Companion Finder
              </span>
            </div>
            <p className="text-slate-400 leading-relaxed text-xs max-w-md">
              An academic prototype implementing an explainable multi-criteria decision
              support algorithm for solo traveler companion discovery. Heuristically
              matches itineraries on destination, dates, budget, interests, and style.
            </p>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-300 text-[11px]">
              <span>Demo Mode</span>
              <span>•</span>
              <span>Browser LocalStorage Persistence</span>
            </div>
          </div>

          {/* Scoring Heuristics */}
          <div className="space-y-2">
            <h4 className="font-semibold text-white uppercase tracking-wider text-[11px]">
              Matching Weights (100 pts)
            </h4>
            <ul className="space-y-1.5 text-slate-400 text-xs">
              <li className="flex justify-between">
                <span>Destination:</span>
                <span className="font-semibold text-slate-200">{MATCHING_WEIGHTS.destination} pts</span>
              </li>
              <li className="flex justify-between">
                <span>Date Overlap:</span>
                <span className="font-semibold text-slate-200">{MATCHING_WEIGHTS.dates} pts</span>
              </li>
              <li className="flex justify-between">
                <span>Shared Interests:</span>
                <span className="font-semibold text-slate-200">{MATCHING_WEIGHTS.interests} pts</span>
              </li>
              <li className="flex justify-between">
                <span>Budget Overlap:</span>
                <span className="font-semibold text-slate-200">{MATCHING_WEIGHTS.budget} pts</span>
              </li>
              <li className="flex justify-between">
                <span>Travel Style:</span>
                <span className="font-semibold text-slate-200">{MATCHING_WEIGHTS.travelStyle} pts</span>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="space-y-2">
            <h4 className="font-semibold text-white uppercase tracking-wider text-[11px]">
              Prototype Pages
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home Overview
                </Link>
              </li>
              <li>
                <Link href="/discover" className="hover:text-white transition-colors">
                  Discover Travelers
                </Link>
              </li>
              <li>
                <Link href="/my-trips" className="hover:text-white transition-colors">
                  My Trips Management
                </Link>
              </li>
              <li>
                <Link href="/requests" className="hover:text-white transition-colors">
                  Connection Requests
                </Link>
              </li>
              <li>
                <Link href="/messages" className="hover:text-white transition-colors">
                  Companion Chat
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-white transition-colors">
                  User Profile
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Academic Disclaimer & Copyright */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500 text-[11px]">
          <p>
            Academic Computer Science Project Demo. Fictional sample data.
            Does not claim reproduction of third-party empirical accuracy benchmarks without supplied dataset.
          </p>
          <p>Local Evaluation Build</p>
        </div>
      </div>
    </footer>
  );
}
