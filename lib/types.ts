// Types for Smart Travel Companion Finder

export type TravelStyle =
  | "Cultural"
  | "Adventure"
  | "Relaxed"
  | "Budget/Backpacker"
  | "Luxury"
  | "Foodie"
  | "Nature/Outdoors"
  | "Solo-friendly";

export const AVAILABLE_INTERESTS: string[] = [
  "Photography",
  "Hiking",
  "Historic Sites",
  "Local Cuisine",
  "Street Food",
  "Museums",
  "Architecture",
  "Nature/Outdoors",
  "Coffee Culture",
  "Walking Tours",
  "Nightlife",
  "Beaches",
  "Scuba Diving",
  "Art Galleries",
  "Camping",
  "Cooking Classes",
];

export const AVAILABLE_TRAVEL_STYLES: TravelStyle[] = [
  "Cultural",
  "Adventure",
  "Relaxed",
  "Budget/Backpacker",
  "Luxury",
  "Foodie",
  "Nature/Outdoors",
  "Solo-friendly",
];

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  location: string;
  avatar: string; // Avatar emoji or visual badge
  avatarBg: string; // Tailwind color class for avatar badge
  bio: string;
  interests: string[];
  budgetMin: number;
  budgetMax: number;
  travelStyles: TravelStyle[];
}

export interface Trip {
  id: string;
  userId: string;
  destination: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  budgetMin: number;
  budgetMax: number;
  interests: string[];
  travelStyle: TravelStyle;
  description: string;
  status: "active" | "closed";
  createdAt: string;
}

export interface FactorScore {
  score: number;
  max: number;
  percentage: number;
  title: string;
  summary: string;
  details: string;
}

export interface MatchBreakdown {
  destination: FactorScore;
  dates: FactorScore;
  budget: FactorScore;
  interests: FactorScore;
  travelStyle: FactorScore;
}

export interface MatchResult {
  candidateUser: UserProfile;
  candidateTrip: Trip;
  totalScore: number; // 0 - 100
  tier: "High" | "Medium" | "Low";
  breakdown: MatchBreakdown;
  plainLanguageReasons: string[];
}

export type RequestStatus = "pending" | "connected" | "rejected";

export interface ConnectionRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  tripId: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  note?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  recipientId: string;
  tripId?: string;
  text: string;
  timestamp: string;
}

export interface AppState {
  currentUserId: string;
  users: UserProfile[];
  trips: Trip[];
  requests: ConnectionRequest[];
  messages: ChatMessage[];
}
