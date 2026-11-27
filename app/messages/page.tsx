"use client";

import React, { useState, useEffect, useMemo, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/context/AppContext";

function MessagesContent() {
  const searchParams = useSearchParams();
  const preselectedUserId = searchParams.get("user");

  const {
    currentUserId,
    users,
    requests,
    messages,
    sendMessage,
    isLoaded,
  } = useApp();

  // Find all companions who have a 'connected' request with current user
  const connectedCompanions = useMemo(() => {
    if (!isLoaded) return [];

    const companionIds = new Set<string>();
    requests.forEach((req) => {
      if (req.status === "connected") {
        if (req.fromUserId === currentUserId) {
          companionIds.add(req.toUserId);
        } else if (req.toUserId === currentUserId) {
          companionIds.add(req.fromUserId);
        }
      }
    });

    return users.filter((u) => companionIds.has(u.id));
  }, [requests, currentUserId, users, isLoaded]);

  // Active chat selected companion id
  const [selectedCompanionId, setSelectedCompanionId] = useState<string | null>(null);
  const [inputMessage, setInputMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Compute active companion: prefer preselected from query param if valid, else user's selected, else first connected
  const effectiveCompanionId = useMemo(() => {
    if (preselectedUserId && connectedCompanions.some((c) => c.id === preselectedUserId)) {
      return preselectedUserId;
    }
    if (selectedCompanionId && connectedCompanions.some((c) => c.id === selectedCompanionId)) {
      return selectedCompanionId;
    }
    return connectedCompanions[0]?.id || null;
  }, [preselectedUserId, selectedCompanionId, connectedCompanions]);

  const activeCompanion = connectedCompanions.find(
    (c) => c.id === effectiveCompanionId
  );

  // Filter messages between current user and active companion
  const activeConversationMessages = useMemo(() => {
    if (!effectiveCompanionId) return [];
    return messages.filter(
      (m) =>
        (m.senderId === currentUserId && m.recipientId === effectiveCompanionId) ||
        (m.senderId === effectiveCompanionId && m.recipientId === currentUserId)
    );
  }, [messages, currentUserId, effectiveCompanionId]);

  // Scroll to bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversationMessages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveCompanionId || !inputMessage.trim()) return;

    sendMessage(effectiveCompanionId, inputMessage.trim());
    setInputMessage("");
  };

  if (!isLoaded) {
    return <div className="text-center py-12 text-slate-500 text-xs">Loading conversations...</div>;
  }

  // Explanatory empty state when user has NO connected companions
  if (connectedCompanions.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center space-y-6 shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto shadow-xs">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>

          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              No Connected Companions Yet
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              In this system, messaging is only unlocked once both travelers have mutually connected.
              This prevents unsolicited outreach and ensures mutual consent.
            </p>
          </div>

          {/* Step-by-Step Demo Guide */}
          <div className="bg-indigo-50/70 border border-indigo-200/80 rounded-2xl p-5 text-left text-xs text-indigo-950 space-y-2.5">
            <h4 className="font-bold text-indigo-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Quick Demo Guide to Test Chat:
            </h4>
            <ol className="list-decimal list-inside space-y-1.5 text-indigo-900 text-xs">
              <li>
                Go to <Link href="/discover" className="font-bold underline text-indigo-700">Discover</Link> as <strong>Alex Rivera</strong> and click <em>Send Request</em> to <strong>Priya Sharma</strong>.
              </li>
              <li>
                Switch the <strong>Demo User</strong> selector in the top navbar to <strong>Priya Sharma</strong>.
              </li>
              <li>
                Navigate to <Link href="/requests" className="font-bold underline text-indigo-700">Requests</Link> and click <strong>Accept</strong> on the incoming request.
              </li>
              <li>
                Return to this <strong>Messages</strong> tab to chat back and forth in real time!
              </li>
            </ol>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/discover"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition-colors"
            >
              Discover Companions
            </Link>
            <Link
              href="/requests"
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
            >
              View Requests
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 py-2">
      <div>
        <h1 className="text-2xl font-black text-slate-900">
          Companion Messages
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Chat directly with your confirmed travel companions to coordinate your trip.
        </p>
      </div>

      {/* Main Chat Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden grid grid-cols-1 md:grid-cols-3 h-[600px]">
        {/* Left Sidebar: Connected Companions List */}
        <div className="border-r border-slate-200 flex flex-col h-full bg-slate-50/50">
          <div className="p-3.5 border-b border-slate-200 bg-white">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Connected Companions ({connectedCompanions.length})
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {connectedCompanions.map((companion) => {
              const isSelected = companion.id === effectiveCompanionId;
              const lastMessage = messages
                .filter(
                  (m) =>
                    (m.senderId === currentUserId && m.recipientId === companion.id) ||
                    (m.senderId === companion.id && m.recipientId === currentUserId)
                )
                .slice(-1)[0];

              return (
                <button
                  type="button"
                  key={companion.id}
                  onClick={() => setSelectedCompanionId(companion.id)}
                  className={`w-full text-left p-3.5 transition-colors cursor-pointer flex items-center gap-3 ${
                    isSelected
                      ? "bg-indigo-50/90 border-r-2 border-indigo-600"
                      : "hover:bg-slate-100/70"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black shrink-0 ${
                      companion.avatarBg || "bg-indigo-600 text-white"
                    }`}
                  >
                    {companion.avatar}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-xs truncate">
                        {companion.name}
                      </span>
                      {lastMessage && (
                        <span className="text-[10px] text-slate-400">
                          {new Date(lastMessage.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {lastMessage ? lastMessage.text : companion.location}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Pane: Active Chat View */}
        <div className="col-span-1 md:col-span-2 flex flex-col h-full bg-white">
          {activeCompanion ? (
            <>
              {/* Chat Header */}
              <div className="p-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black shadow-2xs ${
                      activeCompanion.avatarBg || "bg-indigo-600 text-white"
                    }`}
                  >
                    {activeCompanion.avatar}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-xs sm:text-sm">
                      {activeCompanion.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      <span>{activeCompanion.location}</span>
                      <span>•</span>
                      <span>Connected Companion</span>
                    </p>
                  </div>
                </div>

                <Link
                  href="/discover"
                  className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  View Profile
                </Link>
              </div>

              {/* Message Bubbles History */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-slate-50/30">
                {activeConversationMessages.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-xs space-y-1">
                    <p className="font-semibold text-slate-600">No messages yet.</p>
                    <p>Start the conversation! Say hello or discuss your travel plans.</p>
                  </div>
                ) : (
                  activeConversationMessages.map((msg) => {
                    const isMe = msg.senderId === currentUserId;
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                      >
                        <div
                          className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                            isMe
                              ? "bg-indigo-600 text-white rounded-br-xs"
                              : "bg-white text-slate-900 border border-slate-200 rounded-bl-xs"
                          }`}
                        >
                          <p>{msg.text}</p>
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1 px-1">
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input Bar */}
              <form onSubmit={handleSend} className="p-3 border-t border-slate-200 bg-white flex items-center gap-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder={`Message ${activeCompanion.name}... (Press Enter to send)`}
                  className="flex-1 text-xs px-3.5 py-2.5 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900"
                />
                <button
                  type="submit"
                  disabled={!inputMessage.trim()}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <span>Send</span>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center p-6 text-slate-400 text-xs">
              Select a companion from the list to view your messages.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-xs text-slate-500">Loading chat...</div>}>
      <MessagesContent />
    </Suspense>
  );
}
