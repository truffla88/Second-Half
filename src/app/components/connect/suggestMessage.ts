import { isMentorProfile } from "../cards/liveCards";
import type { UserProfile } from "./types";

const firstName = (name?: string) => (name ?? "").trim().split(/\s+/)[0] || "there";
const same = (a?: string, b?: string) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * One friendly first message, written from what both profiles say (sport, major, work, topics).
 * Members can edit it or send it as is. Parts we have no data for are left out.
 */
export function suggestMessage(me: UserProfile | null | undefined, them: UserProfile): string {
  const myName = firstName(me?.name);
  const hello = `Hi ${firstName(them.name)},`;
  const meMentor = !!me && isMentorProfile(me);
  const themMentor = isMentorProfile(them);

  const sharedTopic = (me?.expertise ?? []).find((t) => (them.expertise ?? []).some((x) => same(x, t)));
  const topic = (sharedTopic ?? them.expertise?.[0])?.toLowerCase();
  const sameSport = same(me?.sport, them.sport);
  const sameMajor = same(me?.major, them.major);

  const sentences: string[] = [];

  if (!meMentor && themMentor) {
    // Student reaching out to a mentor
    sentences.push(
      `I'm ${myName}${me?.sport ? `, a ${me.sport} athlete at NC State` : " at NC State"}${me?.major ? ` studying ${me.major}` : ""}.`,
    );
    if (sameSport) sentences.push(`I saw you played ${them.sport} too.`);
    else if (them.company) sentences.push(`I saw you work at ${them.company}.`);
    else if (them.sector) sentences.push(`I saw you work in ${them.sector}.`);
    sentences.push(topic ? `I'd love your advice on ${topic}.` : "I'd love to hear how you made the jump after sports.");
    sentences.push("Would you be open to a quick chat?");
  } else if (meMentor && !themMentor) {
    // Mentor reaching out to a student
    const now = me?.company ? ` and now work at ${me.company}` : me?.sector ? ` and now work in ${me.sector}` : "";
    sentences.push(`I'm ${myName}${me?.sport ? `, a former ${me.sport} athlete` : ""}${now}.`);
    sentences.push(
      `I saw you're ${them.sport ? `a ${them.sport} athlete` : "a student-athlete"}${them.major ? ` studying ${them.major}` : ""}.`,
    );
    sentences.push(topic ? `I'd be glad to help with ${topic}.` : "I'd be glad to share what helped me in my second half.");
    sentences.push("Want to set up a quick chat?");
  } else {
    // Peers (or two mentors)
    sentences.push(`I'm ${myName}${me?.sport ? `, a ${me.sport} athlete` : ""}.`);
    if (sameMajor) sentences.push(`I saw we both study ${them.major}.`);
    else if (sameSport) sentences.push(`I saw we both play ${them.sport}.`);
    else sentences.push("I'd love to connect.");
    sentences.push("Want to swap tips?");
  }

  return `${hello}\n\n${sentences.join(" ")}\n\nThanks,\n${myName}`;
}
