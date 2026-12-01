import type { PlayerCardData } from "./sampleCards";

export interface MentorMatch {
  mentor: PlayerCardData;
  /** 0-100 */
  score: number;
  /** Short, human reasons, best first */
  reasons: string[];
}

// Points for each thing a student-athlete and mentor have in common. Max total is 100.
const POINTS = { field: 35, topics: 30, sport: 20, major: 15 };
const MAX_MATCHES = 3;

/** Fields that are close enough to earn partial credit. */
const RELATED_FIELDS: Record<string, string[]> = {
  Consulting: ["Finance", "Marketing"],
  Finance: ["Consulting", "Marketing"],
  Marketing: ["Consulting", "Finance"],
  Tech: ["Engineering"],
  Engineering: ["Tech"],
};

const lower = (s: string) => s.toLowerCase();

/** Ranks mentors for one student-athlete. Mentors with nothing in common are left out. */
export function matchMentors(athlete: PlayerCardData, mentors: PlayerCardData[]): MentorMatch[] {
  return mentors
    .map((mentor) => {
      let points = 0;
      const reasons: string[] = [];

      const goal = athlete.match.field;
      if (goal !== "Exploring" && goal === mentor.match.field) {
        points += POINTS.field;
        reasons.push(`Works in ${lower(mentor.match.field)}, your goal`);
      } else if (RELATED_FIELDS[goal]?.includes(mentor.match.field)) {
        points += POINTS.field * 0.4;
        reasons.push(`Works in ${lower(mentor.match.field)}, close to your goal`);
      }

      // Share of what the student wants help with that this mentor covers.
      const shared = athlete.match.topics.filter((t) => mentor.match.topics.includes(t));
      if (shared.length && athlete.match.topics.length) {
        points += (shared.length / athlete.match.topics.length) * POINTS.topics;
        reasons.push(`Can help with ${shared.map(lower).join(", ")}`);
      }

      if (athlete.sport === mentor.sport) {
        points += POINTS.sport;
        reasons.push(`Also played ${lower(mentor.sport)}`);
      }
      if (athlete.match.major === mentor.match.major) {
        points += POINTS.major;
        reasons.push(`Same major: ${mentor.match.major}`);
      }

      return { mentor, score: Math.min(100, Math.round(points)), reasons };
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_MATCHES);
}
