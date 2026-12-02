import { useState, type ReactNode } from "react";
import { Maximize2 } from "lucide-react";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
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
  /** Adds a "Preview bigger" button that opens the card large in a pop-up. */
  resizable?: boolean;
}

/** How much bigger the card is in the preview. */
const PREVIEW_ZOOM = 1.6;

/** A player card on the left and the people it matches with on the right. */
export function MatchPanel({ card, title, subtitle, count, matches, isRequested, isSending, onRequest, empty, cardAction, resizable }: MatchPanelProps) {
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <div className="grid items-start gap-8 rounded-3xl border border-border bg-card-raised/50 p-5 md:grid-cols-[auto_1fr] md:p-8">
      <div className={`mx-auto space-y-3 md:sticky md:top-8 ${resizable ? "w-64 md:w-[22.4rem]" : "w-64"}`}>
        {/* Your own card is shown the largest. Scaling the whole card keeps its text and photo in proportion. */}
        <div className={resizable ? "w-64 md:[zoom:1.4]" : "w-64"}>
          <PlayerCard key={card.id} card={card} />
        </div>
        {resizable && (
          <Button type="button" variant="outline" size="sm" className="w-full" onClick={() => setPreviewOpen(true)}>
            <Maximize2 /> Preview bigger
          </Button>
        )}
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

      {resizable && (
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogContent className="max-h-[95vh] w-auto max-w-[95vw] overflow-auto border-border bg-card sm:max-w-fit">
            <DialogHeader>
              <DialogTitle>Your player card</DialogTitle>
              <DialogDescription>Tap the card to flip it.</DialogDescription>
            </DialogHeader>
            <div className="mx-auto w-64" style={{ zoom: PREVIEW_ZOOM }}>
              <PlayerCard key={card.id} card={card} />
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
