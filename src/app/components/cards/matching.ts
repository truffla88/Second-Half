import type { PlayerCardData } from "./sampleCards";

export interface MentorMatch {
  mentor: PlayerCardData;
  /** 0-100 */
  score: number;
  /** Short, human reasons, best first */
  reasons: string[];
}

// Points for each thing a student-athlete and mentor have in common.
const POINTS = { field: 40, sport: 25, major: 15, topic: 10 };
const MAX_POINTS = POINTS.field + POINTS.sport + POINTS.major + POINTS.topic * 2;
const MAX_MATCHES = 3;

/** Ranks mentors for one student-athlete. Mentors with nothing in common are left out. */
export function matchMentors(athlete: PlayerCardData, mentors: PlayerCardData[]): MentorMatch[] {
  return mentors
    .map((mentor) => {
      let points = 0;
      const reasons: string[] = [];

      if (athlete.match.field !== "Exploring" && athlete.match.field === mentor.match.field) {
        points += POINTS.field;
        reasons.push(`Works in ${mentor.match.field.toLowerCase()}, your goal`);
      }
      if (athlete.sport === mentor.sport) {
        points += POINTS.sport;
        reasons.push(`Also played ${mentor.sport.toLowerCase()}`);
      }
      if (athlete.match.major === mentor.match.major) {
        points += POINTS.major;
        reasons.push(`Same major: ${mentor.match.major}`);
      }
      const shared = athlete.match.topics.filter((t) => mentor.match.topics.includes(t));
      if (shared.length) {
        points += Math.min(shared.length, 2) * POINTS.topic;
        reasons.push(`Can help with ${shared.join(", ").toLowerCase()}`);
      }

      return { mentor, score: Math.round((points / MAX_POINTS) * 100), reasons };
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_MATCHES);
}
