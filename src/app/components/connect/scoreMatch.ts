import type { UserProfile } from "./types";

/** Matches below this percent are not recommended. */
export const MIN_MATCH_PERCENT = 40;

/** Points per kind of overlap. A match is worth points only if the member filled that field in. */
const WEIGHTS = { sport: 3, major: 2, university: 2, topic: 1, location: 1, words: 3 };

// Words that say nothing about a person, so they never count as a text match.
const FILLER_WORDS = new Set(
  ("a an and are as at be been but by can could did do does for from get got had has have her his how i if in into is it " +
    "its just like me more most my no not of on one or our out so some than that the their them then there these they " +
    "this to too up us very want was we were what when where which who why will with would you your about also help " +
    "looking work working really lot new ready student students athlete athletes mentor alumni class").split(" "),
);

const norm = (s?: string) => (s ?? "").toLowerCase().replace(/[^a-z ]/g, "").trim();

const isNcState = (s?: string) => /nc state|ncsu|north carolina state/.test(norm(s));
const sameSchool = (a?: string, b?: string) =>
  !!a && !!b && (norm(a) === norm(b) || (isNcState(a) && isNcState(b)));

const sameMajor = (a?: string, b?: string) =>
  !!a && !!b && (norm(a).includes(norm(b)) || norm(b).includes(norm(a)));

/** "Raleigh, NC" and "Raleigh, North Carolina" are both the city "raleigh". */
const city = (s?: string) => norm((s ?? "").split(",")[0]);

/** Meaningful lowercase words in the free-text parts of a profile (no filler, 4+ letters). */
const keywords = (p: UserProfile) =>
  new Set(
    [p.bio, p.whyConnect, p.workingOn, p.currentActivity, p.sector]
      .join(" ")
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((w) => w.length >= 4 && !FILLER_WORDS.has(w)),
  );

export interface ProfileMatch {
  /** 0-100 */
  percent: number;
  /** Plain-language reasons, best first. Empty when nothing matched. */
  reasons: string[];
}

/**
 * How well `other` matches `me`, using only what both profiles actually contain.
 * The percent is points earned out of the points this member could possibly earn,
 * so a member who has filled in less isn't penalized for fields they left empty.
 */
export function scoreMatch(me: UserProfile, other: UserProfile): ProfileMatch {
  let points = 0;
  let possible = 0;
  const reasons: string[] = [];

  if (me.sport) {
    possible += WEIGHTS.sport;
    if (norm(me.sport) === norm(other.sport)) {
      points += WEIGHTS.sport;
      reasons.push(`also ${other.userType && norm(other.userType) === "studentathlete" ? "plays" : "played"} ${other.sport!.toLowerCase()}`);
    }
  }

  if (me.major) {
    possible += WEIGHTS.major;
    if (sameMajor(me.major, other.major)) {
      points += WEIGHTS.major;
      reasons.push(`same major (${other.major})`);
    }
  }

  if (me.university) {
    possible += WEIGHTS.university;
    if (sameSchool(me.university, other.university)) {
      points += WEIGHTS.university;
      reasons.push(`also at ${other.university}`);
    }
  }

  const myTopics = me.expertise ?? [];
  possible += myTopics.length * WEIGHTS.topic;
  const sharedTopics = myTopics.filter((t) => other.expertise?.some((o) => norm(o) === norm(t)));
  if (sharedTopics.length) {
    points += sharedTopics.length * WEIGHTS.topic;
    reasons.push(`can help with ${sharedTopics.slice(0, 2).join(" and ").toLowerCase()}`);
  }

  if (city(me.location)) {
    possible += WEIGHTS.location;
    if (city(me.location) === city(other.location)) {
      points += WEIGHTS.location;
      reasons.push(`also in ${other.location}`);
    }
  }

  const mine = keywords(me);
  if (mine.size) {
    possible += Math.min(mine.size, WEIGHTS.words);
    const common = [...keywords(other)].filter((w) => mine.has(w));
    if (common.length) {
      points += Math.min(common.length, WEIGHTS.words);
      reasons.push(`you both mention ${common.slice(0, 3).join(", ")}`);
    }
  }

  const percent = possible ? Math.min(100, Math.round((points / possible) * 100)) : 0;
  return { percent, reasons };
}

/** A profile with its match percent and reasons filled in. */
export type RankedProfile = UserProfile & { matchScore: number; reasons: string[] };

/** Scores every candidate, drops weak matches, and returns the best first with percent and reasons attached. */
export function rankMatches(me: UserProfile | null | undefined, candidates: UserProfile[], limit = 3): RankedProfile[] {
  if (!me) return [];
  return candidates
    .filter((c) => c.id !== me.id)
    .map((c) => {
      const { percent, reasons } = scoreMatch(me, c);
      return { ...c, matchScore: percent, reasons };
    })
    .filter((c) => c.matchScore >= MIN_MATCH_PERCENT)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);
}
