export interface UserProfile {
  id: string;
  name: string;
  email: string;
  photo?: string;
  userType: string;
  sport?: string;
  university?: string;
  major?: string;
  sector?: string;
  /** Where a mentor works, e.g. "Deloitte" */
  company?: string;
  expertise?: string[];
  location?: string;
  bio?: string;
  whyConnect?: string;
  matchScore?: number;
  /** Why this person was recommended, e.g. "also played soccer" */
  reasons?: string[];
  currentActivity?: string; // shown on peer cards
  workingOn?: string; // shown on peer cards
  /** What the member chose to show on their player card. Empty fields fall back to profile info. */
  card?: CardDetails;
}

export interface CardDetails {
  number?: string;
  position?: string;
  classYear?: string;
  quote?: string;
  tags?: string[];
  bestTime?: string;
}

/** Longest allowed value for each player card field (cards are small). */
export const CARD_LIMITS = { number: 2, position: 24, classYear: 20, quote: 140, tag: 24, tags: 3, bestTime: 40 };

export interface Notification {
  id: string;
  type: "connection" | "message" | "recommendation";
  message: string;
  time: string;
  read: boolean;
}

export interface Circle {
  id: string;
  name: string;
  description: string;
  category: string;
  members: number;
}

export type ViewMode = "mentors" | "peers";

export const SPORT_OPTIONS = [
  "Basketball",
  "Football",
  "Soccer",
  "Track & Field",
  "Swimming",
  "Tennis",
  "Volleyball",
];

export const EXPERTISE_OPTIONS = [
  "Mental Health",
  "Career Planning",
  "Life Transitions",
  "Academic Balance",
  "Professional Development",
];

export const PEER_GOAL_OPTIONS = [
  "Study Partner",
  "Career Networking",
  "Same Major",
  "Internship Search",
];
