import { UserProfile, Trip, ConnectionRequest, ChatMessage } from "./types";
import {
  INITIAL_USERS,
  INITIAL_TRIPS,
  INITIAL_REQUESTS,
  INITIAL_MESSAGES,
} from "./sampleData";

export const STORAGE_KEYS = {
  USERS: "stcf_app_users_v1",
  TRIPS: "stcf_app_trips_v1",
  REQUESTS: "stcf_app_requests_v1",
  MESSAGES: "stcf_app_messages_v1",
  CURRENT_USER: "stcf_current_user_v1",
  SELECTED_TRIP: "stcf_selected_trip_v1",
};

/**
 * Safely retrieve parsed JSON item from localStorage.
 * Handles SSR environments and JSON parse errors cleanly.
 */
export function getStoredItem<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (error) {
    console.warn(`[storage] Failed to parse key ${key}:`, error);
    return fallback;
  }
}

/**
 * Safely write stringified JSON item to localStorage.
 */
export function setStoredItem<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`[storage] Failed to save key ${key}:`, error);
  }
}

/**
 * Initializes localStorage with sample data if it does not already exist.
 */
export function initializeStorageIfEmpty(): {
  users: UserProfile[];
  trips: Trip[];
  requests: ConnectionRequest[];
  messages: ChatMessage[];
  currentUserId: string;
} {
  const users = getStoredItem<UserProfile[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
  const trips = getStoredItem<Trip[]>(STORAGE_KEYS.TRIPS, INITIAL_TRIPS);
  const requests = getStoredItem<ConnectionRequest[]>(
    STORAGE_KEYS.REQUESTS,
    INITIAL_REQUESTS
  );
  const messages = getStoredItem<ChatMessage[]>(
    STORAGE_KEYS.MESSAGES,
    INITIAL_MESSAGES
  );
  const currentUserId = getStoredItem<string>(
    STORAGE_KEYS.CURRENT_USER,
    "user-alex"
  );

  // If storage didn't have users, persist initial sample data
  if (typeof window !== "undefined" && !window.localStorage.getItem(STORAGE_KEYS.USERS)) {
    setStoredItem(STORAGE_KEYS.USERS, INITIAL_USERS);
    setStoredItem(STORAGE_KEYS.TRIPS, INITIAL_TRIPS);
    setStoredItem(STORAGE_KEYS.REQUESTS, INITIAL_REQUESTS);
    setStoredItem(STORAGE_KEYS.MESSAGES, INITIAL_MESSAGES);
    setStoredItem(STORAGE_KEYS.CURRENT_USER, "user-alex");
  }

  return { users, trips, requests, messages, currentUserId };
}

/**
 * Wipes app keys from localStorage and resets to default sample data.
 */
export function resetAppStorage(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEYS.USERS);
  window.localStorage.removeItem(STORAGE_KEYS.TRIPS);
  window.localStorage.removeItem(STORAGE_KEYS.REQUESTS);
  window.localStorage.removeItem(STORAGE_KEYS.MESSAGES);
  window.localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  window.localStorage.removeItem(STORAGE_KEYS.SELECTED_TRIP);
}
