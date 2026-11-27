"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import {
  UserProfile,
  TravelStyle,
  AVAILABLE_INTERESTS,
  AVAILABLE_TRAVEL_STYLES,
} from "@/lib/types";

interface FormErrors {
  name?: string;
  age?: string;
  location?: string;
  bio?: string;
  budget?: string;
  interests?: string;
  travelStyles?: string;
}

function ProfileForm({
  user,
  onSave,
}: {
  user: UserProfile;
  onSave: (updated: UserProfile) => void;
}) {
  const [formData, setFormData] = useState<UserProfile>(user);
  const [errors, setErrors] = useState<FormErrors>({});

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      newErrors.name = "Display name is required (at least 2 characters).";
    }

    if (!formData.age || isNaN(formData.age) || formData.age < 18 || formData.age > 99) {
      newErrors.age = "Valid adult age between 18 and 99 is required.";
    }

    if (!formData.location.trim()) {
      newErrors.location = "Home location (City, Country) is required.";
    }

    if (!formData.bio.trim() || formData.bio.trim().length < 10) {
      newErrors.bio = "Please write a short bio (at least 10 characters).";
    }

    if (formData.budgetMin < 0 || formData.budgetMax < formData.budgetMin) {
      newErrors.budget = "Budget maximum must be greater than or equal to minimum budget.";
    }

    if (!formData.interests || formData.interests.length === 0) {
      newErrors.interests = "Select at least 1 interest to enable companion matching.";
    }

    if (!formData.travelStyles || formData.travelStyles.length === 0) {
      newErrors.travelStyles = "Select at least 1 preferred travel style.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSave(formData);
  };

  const toggleInterest = (interest: string) => {
    setFormData((prev) => {
      const exists = prev.interests.includes(interest);
      const next = exists
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest];
      return { ...prev, interests: next };
    });
  };

  const toggleStyle = (style: TravelStyle) => {
    setFormData((prev) => {
      const exists = prev.travelStyles.includes(style);
      const next = exists
        ? prev.travelStyles.filter((s) => s !== style)
        : [...prev.travelStyles, style];
      return { ...prev, travelStyles: next };
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-base font-bold text-slate-900">
          Edit Traveler Profile
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Update your personal details, budget range, and activity interests for companion scoring.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Display Name */}
        <div>
          <label htmlFor="name-input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Display Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="name-input"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className={`w-full text-xs px-3.5 py-2.5 border rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900 ${
              errors.name ? "border-rose-400 bg-rose-50/30" : "border-slate-300"
            }`}
            placeholder="e.g. Alex Rivera"
          />
          {errors.name && (
            <p className="text-[11px] text-rose-600 mt-1 font-medium">{errors.name}</p>
          )}
        </div>

        {/* Age */}
        <div>
          <label htmlFor="age-input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Age <span className="text-rose-500">*</span>
          </label>
          <input
            id="age-input"
            type="number"
            min={18}
            max={99}
            value={formData.age || ""}
            onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 0 })}
            className={`w-full text-xs px-3.5 py-2.5 border rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900 ${
              errors.age ? "border-rose-400 bg-rose-50/30" : "border-slate-300"
            }`}
            placeholder="e.g. 26"
          />
          {errors.age && (
            <p className="text-[11px] text-rose-600 mt-1 font-medium">{errors.age}</p>
          )}
        </div>

        {/* Home Location */}
        <div className="sm:col-span-2">
          <label htmlFor="location-input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Home Location (City, Country) <span className="text-rose-500">*</span>
          </label>
          <input
            id="location-input"
            type="text"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            className={`w-full text-xs px-3.5 py-2.5 border rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900 ${
              errors.location ? "border-rose-400 bg-rose-50/30" : "border-slate-300"
            }`}
            placeholder="e.g. Seattle, USA"
          />
          {errors.location && (
            <p className="text-[11px] text-rose-600 mt-1 font-medium">{errors.location}</p>
          )}
        </div>

        {/* Short Bio */}
        <div className="sm:col-span-2">
          <label htmlFor="bio-input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Short Bio <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="bio-input"
            rows={3}
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            className={`w-full text-xs px-3.5 py-2.5 border rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900 ${
              errors.bio ? "border-rose-400 bg-rose-50/30" : "border-slate-300"
            }`}
            placeholder="Share your travel habits, rhythm, and what you look for in a companion..."
          />
          {errors.bio && (
            <p className="text-[11px] text-rose-600 mt-1 font-medium">{errors.bio}</p>
          )}
        </div>

        {/* Typical Budget Range */}
        <div>
          <label htmlFor="budget-min-input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Typical Minimum Budget ($ USD)
          </label>
          <input
            id="budget-min-input"
            type="number"
            min={0}
            step={50}
            value={formData.budgetMin}
            onChange={(e) =>
              setFormData({ ...formData, budgetMin: Math.max(0, parseInt(e.target.value) || 0) })
            }
            className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900"
          />
        </div>

        <div>
          <label htmlFor="budget-max-input" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
            Typical Maximum Budget ($ USD)
          </label>
          <input
            id="budget-max-input"
            type="number"
            min={0}
            step={50}
            value={formData.budgetMax}
            onChange={(e) =>
              setFormData({ ...formData, budgetMax: Math.max(0, parseInt(e.target.value) || 0) })
            }
            className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900"
          />
          {errors.budget && (
            <p className="text-[11px] text-rose-600 mt-1 font-medium">{errors.budget}</p>
          )}
        </div>
      </div>

      {/* Preferred Travel Styles */}
      <div className="space-y-2 pt-2">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
          Preferred Travel Styles <span className="text-rose-500">*</span>
        </label>
        <p className="text-[11px] text-slate-500">
          Select one or more styles that represent how you like to travel.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {AVAILABLE_TRAVEL_STYLES.map((style) => {
            const isSelected = formData.travelStyles.includes(style);
            return (
              <button
                type="button"
                key={style}
                onClick={() => toggleStyle(style)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-2xs"
                    : "bg-white text-slate-700 border-slate-300 hover:border-slate-400"
                }`}
              >
                {isSelected ? "✓ " : "+ "}
                {style}
              </button>
            );
          })}
        </div>
        {errors.travelStyles && (
          <p className="text-[11px] text-rose-600 mt-1 font-medium">{errors.travelStyles}</p>
        )}
      </div>

      {/* Interests Selection */}
      <div className="space-y-2 pt-2">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
          Personal Interests & Activities <span className="text-rose-500">*</span>
        </label>
        <p className="text-[11px] text-slate-500">
          Used by the Jaccard similarity index (20% of matching score).
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {AVAILABLE_INTERESTS.map((interest) => {
            const isSelected = formData.interests.includes(interest);
            return (
              <button
                type="button"
                key={interest}
                onClick={() => toggleInterest(interest)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-2xs"
                    : "bg-white text-slate-700 border-slate-300 hover:border-slate-400"
                }`}
              >
                {isSelected ? "✓ " : "# "}
                {interest}
              </button>
            );
          })}
        </div>
        {errors.interests && (
          <p className="text-[11px] text-rose-600 mt-1 font-medium">{errors.interests}</p>
        )}
      </div>

      {/* Form Submit */}
      <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs text-slate-400">
          Changes persist in browser local storage.
        </span>
        <button
          type="submit"
          className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition-colors cursor-pointer"
        >
          Save Profile
        </button>
      </div>
    </form>
  );
}

export default function ProfilePage() {
  const { currentUser, updateUserProfile, users, currentUserId, setCurrentUserId } = useApp();
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSave = (updated: UserProfile) => {
    updateUserProfile(updated);
    setSuccessMsg("Profile successfully updated and saved to local storage!");
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-2">
      {/* Toast Alert */}
      {successMsg && (
        <div
          role="status"
          aria-live="polite"
          className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-xl flex items-center gap-3 text-xs font-semibold animate-in fade-in duration-200"
        >
          <svg className="w-5 h-5 text-emerald-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span>{successMsg}</span>
        </div>
      )}

      {/* Profile Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black shadow-xs ${
              currentUser.avatarBg || "bg-indigo-600 text-white"
            }`}
          >
            {currentUser.avatar || "AR"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                {currentUser.name}
              </h1>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold border border-indigo-200">
                Active Demo User
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {currentUser.location} • Age {currentUser.age}
            </p>
          </div>
        </div>

        {/* Quick Demo Switcher helper */}
        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs flex items-center gap-2">
          <span className="text-slate-500 font-medium">Switch User:</span>
          <select
            value={currentUserId}
            onChange={(e) => {
              setCurrentUserId(e.target.value);
              setSuccessMsg(null);
            }}
            className="bg-white border border-slate-300 rounded-lg px-2 py-1 font-semibold text-slate-800 text-xs cursor-pointer"
          >
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Keyed Form so state resets cleanly whenever currentUser changes */}
      <ProfileForm key={currentUser.id} user={currentUser} onSave={handleSave} />
    </div>
  );
}
