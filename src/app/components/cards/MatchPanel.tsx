import type { ReactNode } from "react";
import { PlayerCard } from "./PlayerCard";
import { MentorMatchCard } from "./MentorMatchCard";
import type { MentorMatch } from "./matching";
import type { PlayerCardData } from "./sampleCards";

interface MatchPanelProps {
  card: PlayerCardData;
  title: string;
  subtitle: string;
  /** Right of the title, e.g. "2 of 4 mentors" */
  count?: string;
  matches: MentorMatch[];
  isRequested: (userId: string) => boolean;
  isSending?: (userId: string) => boolean;
  onRequest: (userId: string, name: string) => void;
  empty: ReactNode;
  /** Shown under the card, e.g. an "Edit my card" button */
  cardAction?: ReactNode;
}

/** A player card on the left and the people it matches with on the right. */
export function MatchPanel({ card, title, subtitle, count, matches, isRequested, isSending, onRequest, empty, cardAction }: MatchPanelProps) {
  return (
    <div className="grid items-start gap-8 rounded-3xl border border-border bg-card-raised/50 p-5 md:grid-cols-[auto_1fr] md:p-8">
      <div className="mx-auto w-64 space-y-3 md:sticky md:top-8">
        <PlayerCard key={card.id} card={card} />
        {cardAction}
      </div>

      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-xl font-bold text-foreground md:text-2xl">{title}</h3>
          {count && <p className="text-sm text-muted">{count}</p>}
        </div>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>

        <div className="mt-5 space-y-3">
          {matches.map((match, i) => (
            <MentorMatchCard
              key={match.mentor.id}
              match={match}
              rank={i + 1}
              requested={isRequested(match.mentor.id)}
              sending={isSending?.(match.mentor.id)}
              onRequest={() => onRequest(match.mentor.id, match.mentor.name)}
            />
          ))}
          {matches.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border p-6 text-center text-muted">{empty}</div>
          )}
        </div>
      </div>
    </div>
  );
}
