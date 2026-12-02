import { SAMPLE_CARDS } from "../cards/sampleCards";
import { isMentorProfile } from "../cards/liveCards";
import type { UserProfile } from "./types";

export const isSampleId = (id: string) => id.startsWith("sample-");

/** The sample player cards, shaped like real profiles so Connect can list them. */
export const SAMPLE_PROFILES: UserProfile[] = SAMPLE_CARDS.map((card) => ({
  id: `sample-${card.id}`,
  name: card.name,
  email: "",
  photo: card.photo,
  userType: card.role === "mentor" ? "Alumni mentor" : "Student-athlete",
  sport: card.sport,
  university: "NC State",
  major: card.match.major,
  sector: card.match.field,
  company: card.company,
  expertise: card.match.topics,
  bio: card.role === "mentor" ? `${card.profession}. ${card.classYear}.` : undefined,
  whyConnect: card.role === "mentor" ? card.quote : undefined,
  currentActivity: card.profession,
  workingOn: card.role === "athlete" ? card.quote : undefined,
  // Only the facts about each person live here. Match percents and reasons are computed in scoreMatch.ts.
  location: "Raleigh, NC",
}));

/** The sample mentors, as candidates to be scored against the signed-in member's profile. */
export const SAMPLE_MENTORS = SAMPLE_PROFILES.filter((p) => p.userType === "Alumni mentor");

/** Sample people to score for this member: athletes for mentors, mentors for everyone else. */
export const sampleCandidatesFor = (me: UserProfile | null | undefined) =>
  me && isMentorProfile(me) ? SAMPLE_PROFILES.filter((p) => p.userType === "Student-athlete") : SAMPLE_MENTORS;

/** Sample profiles for one tab, filtered the same way the search box and dropdowns work. */
export function filterSampleProfiles(
  mode: "mentors" | "peers",
  searchTerm: string,
  sport: string,
  expertise: string,
): UserProfile[] {
  const term = searchTerm.trim().toLowerCase();
  return SAMPLE_PROFILES.filter((p) => {
    if ((mode === "mentors") !== (p.userType === "Alumni mentor")) return false;
    if (sport !== "all" && p.sport !== sport) return false;
    if (expertise !== "all") {
      const text = [p.major, p.sector, ...(p.expertise ?? [])].join(" ").toLowerCase();
      if (!text.includes(expertise.toLowerCase())) return false;
    }
    if (!term) return true;
    return [p.name, p.sport, p.major, p.sector, p.bio, p.currentActivity, ...(p.expertise ?? [])]
      .join(" ")
      .toLowerCase()
      .includes(term);
  });
}
