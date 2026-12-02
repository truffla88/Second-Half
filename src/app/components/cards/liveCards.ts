// Turns real Second Half profiles (from the backend) into player cards and mentor matches.
import type { UserProfile } from "../connect/types";
import { rankMatches } from "../connect/scoreMatch";
import type { MentorMatch } from "./matching";
import type { CardStat, PlayerCardData } from "./sampleCards";

/** Must match MENTOR_TYPES in supabase/functions/server/index.tsx ("Alumni mentor" is only used by the sample profiles). */
const MENTOR_TYPES = ["Alumnus/a", "Alumni mentor", "Faculty/Staff", "Employer", "Sector Ambassador"];

export const isMentorProfile = (profile: UserProfile) => MENTOR_TYPES.includes(profile.userType);

/** A steady jersey number (1-99) from the user's id, so it doesn't change between visits. */
function jerseyNumber(id: string) {
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) % 9973;
  return String((hash % 99) + 1);
}

const shorten = (value: string | undefined, max = 12) =>
  !value ? "—" : value.length > max ? `${value.slice(0, max - 1)}.` : value;

export function profileToCard(profile: UserProfile): PlayerCardData {
  const mentor = isMentorProfile(profile);
  const expertise = profile.expertise ?? [];
  const custom = profile.card ?? {};
  const customTags = (custom.tags ?? []).filter(Boolean);

  const stats: [CardStat, CardStat, CardStat] = mentor
    ? [
        { label: "Sport", value: shorten(profile.sport) },
        { label: "Major", value: shorten(profile.major) },
        { label: "Now", value: shorten(profile.sector) },
      ]
    : [
        { label: "Sport", value: shorten(profile.sport) },
        { label: "Major", value: shorten(profile.major) },
        { label: "Goal", value: shorten(profile.workingOn ?? profile.currentActivity) },
      ];

  return {
    id: profile.id,
    role: mentor ? "mentor" : "athlete",
    name: profile.name || "Second Half member",
    photo: profile.photo,
    company: mentor ? profile.company : undefined,
    profession: mentor
      ? profile.sector || profile.userType
      : profile.major ? `${profile.major} student` : "Student-athlete",
    number: custom.number || jerseyNumber(profile.id),
    sport: profile.sport ?? "Second Half",
    position: custom.position || profile.userType,
    classYear: custom.classYear || profile.university || "",
    stats,
    quoteLabel: mentor ? "Why I mentor" : "What I'm working on",
    quote: custom.quote || profile.whyConnect || profile.bio || profile.workingOn || "Ready for the second half.",
    tagsLabel: mentor ? "Ask me about" : "Looking for",
    tags: customTags.length ? customTags : expertise.length ? expertise : ["Getting started"],
    path: [profile.sport, profile.major, mentor ? profile.sector : profile.workingOn].filter(Boolean) as string[],
    bestTime: custom.bestTime || "Message on Second Half",
    footerNote: profile.university ?? "",
    match: { major: profile.major ?? "", field: profile.sector ?? "", topics: [...expertise, ...customTags] },
  };
}

/** Builds match cards (with reasons) by scoring the real profiles from /suggestions against the member's own. */
export function suggestionsToMatches(me: UserProfile, suggestions: UserProfile[]): MentorMatch[] {
  return rankMatches(me, suggestions, 3).map((other) => ({
    mentor: profileToCard(other),
    score: other.matchScore,
    reasons: other.reasons.map((r) => r.charAt(0).toUpperCase() + r.slice(1)),
  }));
}
