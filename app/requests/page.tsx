"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";

export default function RequestsPage() {
  const {
    currentUser,
    currentUserId,
    requests,
    users,
    trips,
    updateRequestStatus,
  } = useApp();

  const [activeTab, setActiveTab] = useState<"all" | "pending" | "connected" | "rejected">("all");
  const [directionFilter, setDirectionFilter] = useState<"all" | "received" | "sent">("all");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Find all requests involving current user
  const relevantRequests = requests.filter(
    (r) => r.fromUserId === currentUserId || r.toUserId === currentUserId
  );

  // Filter by direction and tab status
  const filteredRequests = relevantRequests.filter((req) => {
    // Direction
    const isReceived = req.toUserId === currentUserId;
    const isSent = req.fromUserId === currentUserId;

    if (directionFilter === "received" && !isReceived) return false;
    if (directionFilter === "sent" && !isSent) return false;

    // Status Tab
    if (activeTab !== "all" && req.status !== activeTab) return false;

    return true;
  });

  const handleAccept = (reqId: string, senderName: string) => {
    updateRequestStatus(reqId, "connected");
    showToast(`Connected with ${senderName}! You can now message each other.`);
  };

  const handleReject = (reqId: string) => {
    updateRequestStatus(reqId, "rejected");
    showToast("Request declined.");
  };

  return (
    <div className="space-y-8 py-2">
      {/* Toast Alert */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-slate-700 text-xs font-semibold animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            Companion Requests
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Review incoming connection proposals and monitor outgoing companion requests for {currentUser.name}.
          </p>
        </div>

        {/* Demo Switcher Quick Tip */}
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-3.5 py-2 text-xs text-indigo-900 max-w-sm">
          <span className="font-bold">Demo Tip:</span> Switch between{" "}
          <strong>Alex</strong> and <strong>Priya</strong> in the top header to simulate sending and accepting requests!
        </div>
      </div>

      {/* Filter Tabs & Direction Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {(["all", "pending", "connected", "rejected"] as const).map((tab) => {
            const count = relevantRequests.filter((r) =>
              tab === "all" ? true : r.status === tab
            ).length;

            return (
              <button
                type="button"
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  activeTab === tab
                    ? "bg-indigo-600 text-white shadow-2xs"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    activeTab === tab
                      ? "bg-white/20 text-white"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Direction Filter Pills */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start md:self-auto text-xs">
          {(["all", "received", "sent"] as const).map((dir) => (
            <button
              type="button"
              key={dir}
              onClick={() => setDirectionFilter(dir)}
              className={`px-3 py-1.5 rounded-lg font-semibold capitalize transition-all cursor-pointer ${
                directionFilter === dir
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {dir === "all" ? "All Requests" : dir === "received" ? "Received" : "Sent"}
            </button>
          ))}
        </div>
      </div>

      {/* Requests List */}
      {filteredRequests.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-800">
              No Requests In This Category
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {activeTab === "pending"
                ? "No pending connection requests right now. Head over to Discover to send connection requests to companions."
                : "No matching requests found for your selected filters."}
            </p>
          </div>
          <Link
            href="/discover"
            className="inline-block px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors"
          >
            Discover Companions
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((req) => {
            const isReceived = req.toUserId === currentUserId;
            const otherUserId = isReceived ? req.fromUserId : req.toUserId;
            const otherUser = users.find((u) => u.id === otherUserId);
            const relatedTrip = trips.find((t) => t.id === req.tripId);

            if (!otherUser) return null;

            return (
              <div
                key={req.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs hover:shadow-sm transition-all flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                {/* User & Trip Info */}
                <div className="flex items-start gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center text-lg font-black shrink-0 ${
                      otherUser.avatarBg || "bg-indigo-600 text-white"
                    }`}
                  >
                    {otherUser.avatar}
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-sm">
                        {otherUser.name}
                      </h3>
                      <span className="text-xs text-slate-500 font-medium">
                        • {otherUser.location}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isReceived
                            ? "bg-sky-50 text-sky-700 border border-sky-200"
                            : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                        }`}
                      >
                        {isReceived ? "Incoming Request" : "Sent by You"}
                      </span>
                    </div>

                    {relatedTrip && (
                      <p className="text-xs text-slate-700 flex items-center gap-1.5 font-medium">
                        <span className="text-slate-400">Related Trip:</span>
                        <strong className="text-slate-900">{relatedTrip.destination}</strong>
                        <span className="text-slate-400">•</span>
                        <span>{relatedTrip.startDate} to {relatedTrip.endDate}</span>
                      </p>
                    )}

                    {req.note && (
                      <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200/80 italic mt-1.5">
                        &ldquo;{req.note}&rdquo;
                      </p>
                    )}

                    <p className="text-[11px] text-slate-400 pt-1">
                      Sent on {new Date(req.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                {/* Status & Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0 self-end md:self-center">
                  {/* Status Badge */}
                  <div>
                    {req.status === "connected" ? (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        Connected
                      </span>
                    ) : req.status === "pending" ? (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                        Pending Response
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300 inline-flex items-center gap-1.5">
                        Declined
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    {isReceived && req.status === "pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleAccept(req.id, otherUser.name)}
                          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReject(req.id)}
                          className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Decline
                        </button>
                      </>
                    )}

                    {req.status === "connected" && (
                      <Link
                        href={`/messages?user=${otherUserId}`}
                        className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors inline-flex items-center gap-1.5"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        Open Chat
                      </Link>
                    )}

                    {!isReceived && req.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => handleReject(req.id)}
                        className="px-3 py-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 text-xs font-medium transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
