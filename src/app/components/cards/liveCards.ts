// Turns real Second Half profiles (from the backend) into player cards and mentor matches.
import type { UserProfile } from "../connect/types";
import type { MentorMatch } from "./matching";
import type { CardStat, PlayerCardData } from "./sampleCards";

/** Must match MENTOR_TYPES in supabase/functions/server/index.tsx. */
const MENTOR_TYPES = ["Alumnus/a", "Faculty/Staff", "Employer", "Sector Ambassador"];

/** Most points /suggestions can give: sport 3 + major 2 + university 2, plus 1 per shared expertise. */
const STRONG_MATCH_POINTS = 7;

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

/** Builds match cards (with reasons) from the backend's /suggestions, which are already ranked. */
export function suggestionsToMatches(me: UserProfile, suggestions: UserProfile[]): MentorMatch[] {
  return suggestions.map((other) => {
    const reasons: string[] = [];
    if (me.sport && other.sport === me.sport) reasons.push(`Also played ${me.sport.toLowerCase()}`);
    if (me.major && other.major === me.major) reasons.push(`Same major: ${me.major}`);
    if (me.university && other.university === me.university) reasons.push(`Also from ${me.university}`);
    const shared = (me.expertise ?? []).filter((e) => other.expertise?.includes(e));
    if (shared.length) reasons.push(`Can talk about ${shared.join(", ").toLowerCase()}`);
    if (!reasons.length && other.sector) reasons.push(`Works in ${other.sector}`);

    const points = other.matchScore ?? 0;
    return {
      mentor: profileToCard(other),
      score: Math.min(100, Math.round((points / STRONG_MATCH_POINTS) * 100)),
      reasons,
    };
  });
}
