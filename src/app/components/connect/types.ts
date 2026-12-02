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
  /** A mentor's preferred meeting length in minutes. Defaults to 15. */
  meetingMinutes?: number;
  /** A mentor's current job title, e.g. "Product manager" */
  jobTitle?: string;
  linkedinUrl?: string;
  /** Year a former student-athlete graduated, e.g. "2019" */
  graduationYear?: string;
  /** Work history from onboarding or a LinkedIn import */
  experiences?: WorkExperience[];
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

/** What a mentor can pick on the last onboarding step. Includes the Connect page's expertise filters. */
export const MENTOR_TOPICS = [
  ...EXPERTISE_OPTIONS,
  "Resumes",
  "Internships",
  "Networking",
  "Interview Prep",
  "Grad School",
];

/** Meetings start at 15 minutes. Either side can adjust. */
export const DEFAULT_MEETING_MINUTES = 15;
export const MEETING_OPTIONS = [10, 15, 20, 30, 45, 60];

export interface WorkExperience {
  id: string;
  title: string;
  employmentType: string;
  company: string;
  /** A job they still have */
  current?: boolean;
  startedOn?: string;
  endedOn?: string;
}
