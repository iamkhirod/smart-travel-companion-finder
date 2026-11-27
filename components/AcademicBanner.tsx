"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { ResetConfirmModal } from "./ResetConfirmModal";

export function AcademicBanner() {
  const { resetDemoData } = useApp();
  const [showResetModal, setShowResetModal] = useState(false);

  return (
    <>
      <div className="bg-indigo-950 text-indigo-100 text-xs py-2 px-4 border-b border-indigo-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
              Academic Prototype
            </span>
            <span>
              Rule-based explainable companion matching. All traveler profiles and trips are fictional.
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline text-indigo-300">
              Evaluation & Defense Demo
            </span>
            <button
              onClick={() => setShowResetModal(true)}
              className="inline-flex items-center text-xs font-medium text-indigo-200 hover:text-white underline underline-offset-2 transition-colors cursor-pointer"
              title="Reset all profiles, trips, requests and chat to original sample state"
            >
              Reset Demo Data
            </button>
          </div>
        </div>
      </div>

      <ResetConfirmModal
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
        onConfirm={() => {
          resetDemoData();
          setShowResetModal(false);
        }}
      />
    </>
  );
}
