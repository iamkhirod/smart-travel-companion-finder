"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import {
  Trip,
  TravelStyle,
  AVAILABLE_INTERESTS,
  AVAILABLE_TRAVEL_STYLES,
} from "@/lib/types";

interface TripFormErrors {
  destination?: string;
  dates?: string;
  budget?: string;
  interests?: string;
  description?: string;
}

export default function MyTripsPage() {
  const {
    currentUser,
    userTrips,
    createTrip,
    updateTrip,
    deleteTrip,
    selectedTripId,
    setSelectedTripId,
  } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTripId, setEditingTripId] = useState<string | null>(null);

  // Form state
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [budgetMin, setBudgetMin] = useState<number>(1500);
  const [budgetMax, setBudgetMax] = useState<number>(2500);
  const [travelStyle, setTravelStyle] = useState<TravelStyle>("Cultural");
  const [interests, setInterests] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"active" | "closed">("active");

  const [errors, setErrors] = useState<TripFormErrors>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const openCreateModal = () => {
    setEditingTripId(null);
    setDestination("");
    setStartDate(new Date().toISOString().split("T")[0]);
    setEndDate(new Date(Date.now() + 10 * 86400000).toISOString().split("T")[0]);
    setBudgetMin(currentUser.budgetMin || 1500);
    setBudgetMax(currentUser.budgetMax || 2500);
    setTravelStyle(currentUser.travelStyles[0] || "Cultural");
    setInterests(currentUser.interests.slice(0, 3));
    setDescription("");
    setStatus("active");
    setErrors({});
    setIsModalOpen(true);
  };

  const openEditModal = (trip: Trip) => {
    setEditingTripId(trip.id);
    setDestination(trip.destination);
    setStartDate(trip.startDate);
    setEndDate(trip.endDate);
    setBudgetMin(trip.budgetMin);
    setBudgetMax(trip.budgetMax);
    setTravelStyle(trip.travelStyle);
    setInterests(trip.interests || []);
    setDescription(trip.description || "");
    setStatus(trip.status);
    setErrors({});
    setIsModalOpen(true);
  };

  const validate = (): boolean => {
    const newErrors: TripFormErrors = {};

    if (!destination.trim() || destination.trim().length < 2) {
      newErrors.destination = "Destination (City, Country) is required.";
    }

    if (!startDate || !endDate) {
      newErrors.dates = "Both start date and end date are required.";
    } else if (new Date(startDate) > new Date(endDate)) {
      newErrors.dates = "Start date must occur before or on end date.";
    }

    if (budgetMin < 0 || budgetMax < budgetMin) {
      newErrors.budget = "Maximum budget must be greater than or equal to minimum budget.";
    }

    if (interests.length === 0) {
      newErrors.interests = "Select at least 1 interest activity for this trip.";
    }

    if (!description.trim() || description.trim().length < 5) {
      newErrors.description = "Provide a brief description of your planned itinerary.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (editingTripId) {
      const existing = userTrips.find((t) => t.id === editingTripId);
      if (existing) {
        updateTrip({
          ...existing,
          destination: destination.trim(),
          startDate,
          endDate,
          budgetMin,
          budgetMax,
          travelStyle,
          interests,
          description: description.trim(),
          status,
        });
        showToast("Trip updated successfully!");
      }
    } else {
      createTrip({
        destination: destination.trim(),
        startDate,
        endDate,
        budgetMin,
        budgetMax,
        travelStyle,
        interests,
        description: description.trim(),
        status,
      });
      showToast("New trip created and activated!");
    }

    setIsModalOpen(false);
  };

  const toggleInterest = (interest: string) => {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
  };

  const handleDelete = (tripId: string) => {
    if (window.confirm("Are you sure you want to delete this trip itinerary?")) {
      deleteTrip(tripId);
      showToast("Trip deleted.");
    }
  };

  const toggleStatus = (trip: Trip) => {
    const nextStatus = trip.status === "active" ? "closed" : "active";
    updateTrip({ ...trip, status: nextStatus });
    showToast(`Trip marked as ${nextStatus}.`);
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            My Travel Itineraries
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Manage your personal upcoming and past trips for {currentUser.name}. Active trips are used to find matching companions.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition-colors cursor-pointer flex items-center gap-2 self-start sm:self-auto"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>Create New Trip</span>
        </button>
      </div>

      {/* Trips Grid */}
      {userTrips.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4 shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-800">
              No Trips Created Yet
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Add your upcoming travel destination and dates to discover companions heading to the same place.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            Create Your First Trip
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {userTrips.map((trip) => {
            const isMatchingTrip = selectedTripId === trip.id || (!selectedTripId && trip.status === "active");

            return (
              <div
                key={trip.id}
                className={`bg-white rounded-2xl border p-6 shadow-xs flex flex-col justify-between space-y-4 transition-all ${
                  isMatchingTrip
                    ? "border-indigo-400 ring-2 ring-indigo-500/20 shadow-md"
                    : "border-slate-200"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                          trip.status === "active"
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                            : "bg-slate-100 text-slate-600 border border-slate-300"
                        }`}
                      >
                        {trip.status === "active" ? "● Active Trip" : "Closed"}
                      </span>

                      {isMatchingTrip && trip.status === "active" && (
                        <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                          Active in Discover
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleStatus(trip)}
                      className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 cursor-pointer underline underline-offset-2"
                    >
                      {trip.status === "active" ? "Close" : "Re-activate"}
                    </button>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-lg mb-1">
                    {trip.destination}
                  </h3>

                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/80 text-xs space-y-1.5 mb-3">
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Travel Dates:</span>
                      <span className="font-semibold text-slate-900">
                        {trip.startDate} → {trip.endDate}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Budget:</span>
                      <span className="font-semibold text-slate-900">
                        ${trip.budgetMin.toLocaleString()} - ${trip.budgetMax.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Style:</span>
                      <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold text-[10px] border border-indigo-200">
                        {trip.travelStyle}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed mb-3 line-clamp-3">
                    {trip.description}
                  </p>

                  <div className="flex flex-wrap gap-1">
                    {trip.interests.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  {trip.status === "active" && (
                    <button
                      type="button"
                      onClick={() => setSelectedTripId(trip.id)}
                      className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                        selectedTripId === trip.id
                          ? "bg-indigo-600 text-white font-bold"
                          : "text-indigo-600 hover:bg-indigo-50"
                      }`}
                    >
                      {selectedTripId === trip.id ? "✓ Set as Active" : "Use for Matching"}
                    </button>
                  )}

                  <div className="flex items-center gap-1 ml-auto">
                    <button
                      type="button"
                      onClick={() => openEditModal(trip)}
                      className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(trip.id)}
                      className="px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Trip Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="trip-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
        >
          <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <h2 id="trip-modal-title" className="text-base font-bold">
                {editingTripId ? "Edit Trip Itinerary" : "Create New Trip Itinerary"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
                aria-label="Close dialog"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              {/* Destination */}
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Destination (City, Country) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Kyoto, Japan or Rome & Florence, Italy"
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900 ${
                    errors.destination ? "border-rose-400 bg-rose-50/30" : "border-slate-300"
                  }`}
                />
                {errors.destination && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">{errors.destination}</p>
                )}
              </div>

              {/* Travel Dates */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Start Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    End Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900"
                  />
                </div>
                {errors.dates && (
                  <p className="col-span-2 text-[11px] text-rose-600 font-medium">{errors.dates}</p>
                )}
              </div>

              {/* Budget Min / Max */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Budget Min ($ USD)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={budgetMin}
                    onChange={(e) => setBudgetMin(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Budget Max ($ USD)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={50}
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900"
                  />
                </div>
                {errors.budget && (
                  <p className="col-span-2 text-[11px] text-rose-600 font-medium">{errors.budget}</p>
                )}
              </div>

              {/* Travel Style */}
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Trip Style
                </label>
                <select
                  value={travelStyle}
                  onChange={(e) => setTravelStyle(e.target.value as TravelStyle)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900 bg-white"
                >
                  {AVAILABLE_TRAVEL_STYLES.map((style) => (
                    <option key={style} value={style}>
                      {style}
                    </option>
                  ))}
                </select>
              </div>

              {/* Trip Activity Interests */}
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Trip Activities & Interests <span className="text-rose-500">*</span>
                </label>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {AVAILABLE_INTERESTS.map((interest) => {
                    const isSelected = interests.includes(interest);
                    return (
                      <button
                        type="button"
                        key={interest}
                        onClick={() => toggleInterest(interest)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white text-slate-700 border-slate-300 hover:border-slate-400"
                        }`}
                      >
                        {isSelected ? "✓ " : "+ "}
                        {interest}
                      </button>
                    );
                  })}
                </div>
                {errors.interests && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">{errors.interests}</p>
                )}
              </div>

              {/* Short Description */}
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Itinerary Description <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Outline key places you plan to visit, pace, day trips..."
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900 ${
                    errors.description ? "border-rose-400 bg-rose-50/30" : "border-slate-300"
                  }`}
                />
                {errors.description && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">{errors.description}</p>
                )}
              </div>

              {/* Status Toggle */}
              <div className="flex items-center gap-3 pt-2">
                <label className="font-bold text-slate-700 uppercase tracking-wider">
                  Trip Status:
                </label>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="active"
                      checked={status === "active"}
                      onChange={() => setStatus("active")}
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="font-semibold text-slate-800">Active</span>
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="radio"
                      name="status"
                      value="closed"
                      checked={status === "closed"}
                      onChange={() => setStatus("closed")}
                      className="text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-slate-600">Closed</span>
                  </label>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors cursor-pointer"
                >
                  {editingTripId ? "Update Trip" : "Create Trip"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
