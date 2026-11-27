"use client";

import React, { createContext, useContext, useEffect, useState, useMemo } from "react";
import {
  UserProfile,
  Trip,
  ConnectionRequest,
  ChatMessage,
  RequestStatus,
} from "@/lib/types";
import {
  INITIAL_USERS,
  INITIAL_TRIPS,
  INITIAL_REQUESTS,
  INITIAL_MESSAGES,
} from "@/lib/sampleData";
import {
  STORAGE_KEYS,
  getStoredItem,
  setStoredItem,
  resetAppStorage,
} from "@/lib/storage";

interface AppContextType {
  isLoaded: boolean;
  currentUser: UserProfile;
  currentUserId: string;
  users: UserProfile[];
  trips: Trip[];
  requests: ConnectionRequest[];
  messages: ChatMessage[];
  userTrips: Trip[];
  activeTrip: Trip | null;
  selectedTripId: string | null;
  setCurrentUserId: (id: string) => void;
  setSelectedTripId: (id: string | null) => void;
  updateUserProfile: (profile: UserProfile) => void;
  createTrip: (tripData: Omit<Trip, "id" | "createdAt" | "userId">) => Trip;
  updateTrip: (updatedTrip: Trip) => void;
  deleteTrip: (tripId: string) => void;
  sendRequest: (
    toUserId: string,
    tripId: string,
    note?: string
  ) => { success: boolean; message: string; requestId?: string };
  updateRequestStatus: (requestId: string, status: RequestStatus) => void;
  sendMessage: (recipientId: string, text: string, tripId?: string) => boolean;
  resetDemoData: () => void;
  isConnectedWith: (otherUserId: string) => boolean;
  hasPendingRequestWith: (otherUserId: string) => boolean;
  getRequestStatusWith: (otherUserId: string) => RequestStatus | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentUserId, setCurrentUserIdState] = useState<string>("user-alex");
  const [users, setUsers] = useState<UserProfile[]>(INITIAL_USERS);
  const [trips, setTrips] = useState<Trip[]>(INITIAL_TRIPS);
  const [requests, setRequests] = useState<ConnectionRequest[]>(INITIAL_REQUESTS);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [selectedTripId, setSelectedTripIdState] = useState<string | null>(null);

  // Initialize from localStorage on client mount (asynchronously to adhere to React 19 rules)
  useEffect(() => {
    const timer = setTimeout(() => {
      const loadedUsers = getStoredItem<UserProfile[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
      const loadedTrips = getStoredItem<Trip[]>(STORAGE_KEYS.TRIPS, INITIAL_TRIPS);
      const loadedRequests = getStoredItem<ConnectionRequest[]>(
        STORAGE_KEYS.REQUESTS,
        INITIAL_REQUESTS
      );
      const loadedMessages = getStoredItem<ChatMessage[]>(
        STORAGE_KEYS.MESSAGES,
        INITIAL_MESSAGES
      );
      const loadedUserId = getStoredItem<string>(
        STORAGE_KEYS.CURRENT_USER,
        "user-alex"
      );
      const loadedTripId = getStoredItem<string | null>(
        STORAGE_KEYS.SELECTED_TRIP,
        null
      );

      setUsers(loadedUsers);
      setTrips(loadedTrips);
      setRequests(loadedRequests);
      setMessages(loadedMessages);
      setCurrentUserIdState(loadedUserId);
      setSelectedTripIdState(loadedTripId);
      setIsLoaded(true);
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  // Sync state changes to localStorage
  useEffect(() => {
    if (!isLoaded) return;
    setStoredItem(STORAGE_KEYS.USERS, users);
  }, [users, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    setStoredItem(STORAGE_KEYS.TRIPS, trips);
  }, [trips, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    setStoredItem(STORAGE_KEYS.REQUESTS, requests);
  }, [requests, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    setStoredItem(STORAGE_KEYS.MESSAGES, messages);
  }, [messages, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    setStoredItem(STORAGE_KEYS.CURRENT_USER, currentUserId);
  }, [currentUserId, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    setStoredItem(STORAGE_KEYS.SELECTED_TRIP, selectedTripId);
  }, [selectedTripId, isLoaded]);

  // Current active user object
  const currentUser = useMemo(() => {
    const found = users.find((u) => u.id === currentUserId);
    return found || users[0] || INITIAL_USERS[0];
  }, [users, currentUserId]);

  // Trips owned by current user
  const userTrips = useMemo(() => {
    return trips.filter((t) => t.userId === currentUserId);
  }, [trips, currentUserId]);

  // The active trip used for matching
  const activeTrip = useMemo(() => {
    if (selectedTripId) {
      const selected = userTrips.find((t) => t.id === selectedTripId && t.status === "active");
      if (selected) return selected;
    }
    // Default to the first active trip
    return userTrips.find((t) => t.status === "active") || userTrips[0] || null;
  }, [userTrips, selectedTripId]);

  const setCurrentUserId = (id: string) => {
    setCurrentUserIdState(id);
    setSelectedTripIdState(null); // Reset selected trip so it picks from the new user's trips
  };

  const setSelectedTripId = (id: string | null) => {
    setSelectedTripIdState(id);
  };

  const updateUserProfile = (updatedProfile: UserProfile) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === updatedProfile.id ? updatedProfile : u))
    );
  };

  const createTrip = (tripData: Omit<Trip, "id" | "createdAt" | "userId">): Trip => {
    const newTrip: Trip = {
      ...tripData,
      id: `trip-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId: currentUserId,
      createdAt: new Date().toISOString(),
    };
    setTrips((prev) => [newTrip, ...prev]);
    if (!activeTrip) {
      setSelectedTripIdState(newTrip.id);
    }
    return newTrip;
  };

  const updateTrip = (updatedTrip: Trip) => {
    setTrips((prev) =>
      prev.map((t) => (t.id === updatedTrip.id ? updatedTrip : t))
    );
  };

  const deleteTrip = (tripId: string) => {
    setTrips((prev) => prev.filter((t) => t.id !== tripId));
    if (selectedTripId === tripId) {
      setSelectedTripIdState(null);
    }
  };

  const sendRequest = (
    toUserId: string,
    tripId: string,
    note?: string
  ): { success: boolean; message: string; requestId?: string } => {
    if (toUserId === currentUserId) {
      return { success: false, message: "You cannot send a connection request to yourself." };
    }

    // Check for existing request between these two users (either direction)
    const existing = requests.find(
      (r) =>
        (r.fromUserId === currentUserId && r.toUserId === toUserId) ||
        (r.fromUserId === toUserId && r.toUserId === currentUserId)
    );

    if (existing) {
      if (existing.status === "connected") {
        return { success: false, message: "You are already connected with this traveler!" };
      }
      if (existing.status === "pending") {
        return { success: false, message: "A connection request is already pending between you." };
      }
      if (existing.status === "rejected") {
        const updatedRequests = requests.map((r) =>
          r.id === existing.id
            ? {
                ...r,
                fromUserId: currentUserId,
                toUserId,
                tripId,
                status: "pending" as RequestStatus,
                updatedAt: new Date().toISOString(),
                note: note || r.note,
              }
            : r
        );
        setRequests(updatedRequests);
        return { success: true, message: "Request re-sent successfully!", requestId: existing.id };
      }
    }

    const newReq: ConnectionRequest = {
      id: `req-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      fromUserId: currentUserId,
      toUserId,
      tripId,
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      note: note || "Hi! I saw your trip and compatibility score, let's connect!",
    };

    setRequests((prev) => [newReq, ...prev]);
    return { success: true, message: "Connection request sent!", requestId: newReq.id };
  };

  const updateRequestStatus = (requestId: string, status: RequestStatus) => {
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status, updatedAt: new Date().toISOString() }
          : r
      )
    );
  };

  const sendMessage = (recipientId: string, text: string, tripId?: string): boolean => {
    const trimmed = text.trim();
    if (!trimmed) return false;

    // Verify connection status
    const isConnected = requests.some(
      (r) =>
        r.status === "connected" &&
        ((r.fromUserId === currentUserId && r.toUserId === recipientId) ||
          (r.fromUserId === recipientId && r.toUserId === currentUserId))
    );

    if (!isConnected) {
      console.warn("Cannot send message: Users are not connected.");
      return false;
    }

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      senderId: currentUserId,
      recipientId,
      tripId,
      text: trimmed,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMsg]);
    return true;
  };

  const isConnectedWith = (otherUserId: string): boolean => {
    return requests.some(
      (r) =>
        r.status === "connected" &&
        ((r.fromUserId === currentUserId && r.toUserId === otherUserId) ||
          (r.fromUserId === otherUserId && r.toUserId === currentUserId))
    );
  };

  const hasPendingRequestWith = (otherUserId: string): boolean => {
    return requests.some(
      (r) =>
        r.status === "pending" &&
        ((r.fromUserId === currentUserId && r.toUserId === otherUserId) ||
          (r.fromUserId === otherUserId && r.toUserId === currentUserId))
    );
  };

  const getRequestStatusWith = (otherUserId: string): RequestStatus | null => {
    const req = requests.find(
      (r) =>
        (r.fromUserId === currentUserId && r.toUserId === otherUserId) ||
        (r.fromUserId === otherUserId && r.toUserId === currentUserId)
    );
    return req ? req.status : null;
  };

  const resetDemoData = () => {
    resetAppStorage();
    setUsers(INITIAL_USERS);
    setTrips(INITIAL_TRIPS);
    setRequests(INITIAL_REQUESTS);
    setMessages(INITIAL_MESSAGES);
    setCurrentUserIdState("user-alex");
    setSelectedTripIdState(null);
  };

  return (
    <AppContext.Provider
      value={{
        isLoaded,
        currentUser,
        currentUserId,
        users,
        trips,
        requests,
        messages,
        userTrips,
        activeTrip,
        selectedTripId,
        setCurrentUserId,
        setSelectedTripId,
        updateUserProfile,
        createTrip,
        updateTrip,
        deleteTrip,
        sendRequest,
        updateRequestStatus,
        sendMessage,
        resetDemoData,
        isConnectedWith,
        hasPendingRequestWith,
        getRequestStatusWith,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
