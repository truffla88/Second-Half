import { Check, Clock, IdCard, Send } from "lucide-react";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "../ui/dialog";
import { CardPhoto, PlayerCard } from "./PlayerCard";
import type { MentorMatch } from "./matching";

interface MentorMatchCardProps {
  match: MentorMatch;
  rank: number;
  requested: boolean;
  /** True while the request is being sent */
  sending?: boolean;
  onRequest: () => void;
}

// Mini-card colors per role (full class strings so Tailwind can find them).
const MINI = {
  mentor: { frame: "from-amber-200 via-yellow-500 to-amber-700", number: "text-amber-300" },
  athlete: { frame: "from-sky-200 via-blue-500 to-blue-900", number: "text-sky-300" },
};

/** One suggested match (usually a mentor for a student-athlete), with why they match and a connect button. */
export function MentorMatchCard({ match, rank, requested, sending = false, onRequest }: MentorMatchCardProps) {
  const { mentor, score, reasons } = match;
  const isTop = rank === 1;
  const mini = MINI[mentor.role];
  const subtitle = [mentor.profession, mentor.sport, mentor.classYear]
    .filter((part, i, all) => part && all.indexOf(part) === i)
    .join(" · ");

  return (
    <article
      className={`relative flex flex-col gap-4 rounded-2xl border bg-card p-4 transition-colors sm:flex-row sm:p-5 ${
        isTop ? "border-amber-400/60 shadow-[0_8px_30px_rgba(245,158,11,0.12)]" : "border-border hover:border-primary/50"
      }`}
    >
      {/* Mini card */}
      <div className="flex items-start justify-between gap-4 sm:block">
        <div className={`relative h-20 w-16 shrink-0 rounded-lg bg-gradient-to-br ${mini.frame} p-[3px] shadow-md`}>
          <div className="relative h-full w-full overflow-hidden rounded-md bg-gradient-to-br from-[#13294b] via-[#1d3f72] to-[#0b1a33] text-white">
            <CardPhoto name={mentor.name} photo={mentor.photo} className="h-full w-full" />
            <span className={`absolute inset-x-0 bottom-0 bg-[#0b1a33]/80 text-center text-[9px] font-bold uppercase tracking-widest ${mini.number}`}>
              #{mentor.number}
            </span>
          </div>
        </div>
        <MatchScore score={score} className="flex sm:hidden" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {isTop && (
              <p className="mb-1 text-[11px] font-bold uppercase tracking-widest text-amber-500">Best match</p>
            )}
            <h3 className="truncate text-lg font-bold leading-tight text-foreground">{mentor.name}</h3>
            <p className="text-sm text-muted">
              {subtitle}
            </p>
          </div>
          <MatchScore score={score} className="hidden sm:flex" />
        </div>

        <ul className="mt-3 space-y-1.5">
          {reasons.map((reason) => (
            <li key={reason} className="flex items-start gap-2 text-sm text-foreground">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              {reason}
            </li>
          ))}
        </ul>

        <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
          <Clock className="h-3.5 w-3.5" /> {mentor.bestTime}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {requested ? (
            <Button variant="success" size="sm" disabled>
              <Check /> Intro requested
            </Button>
          ) : (
            <Button size="sm" onClick={onRequest} disabled={sending}>
              <Send /> {sending ? "Sending..." : "Request intro"}
            </Button>
          )}
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <IdCard /> View card
              </Button>
            </DialogTrigger>
            <DialogContent className="w-auto max-w-fit border-border bg-card p-8">
              <DialogTitle className="sr-only">{mentor.name}'s player card</DialogTitle>
              <DialogDescription className="sr-only">Click the card to flip it.</DialogDescription>
              <PlayerCard card={mentor} />
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </article>
  );
}

const strength = (score: number) =>
  score >= 60 ? { label: "Strong match", bars: 3 } : score >= 25 ? { label: "Good match", bars: 2 } : { label: "Worth a chat", bars: 1 };

/** `className` must set the display (e.g. "flex sm:hidden"). */
function MatchScore({ score, className }: { score: number; className: string }) {
  const { label, bars } = strength(score);
  return (
    <div className={`shrink-0 flex-col items-end gap-1 ${className}`} title={`Match score ${score}/100`}>
      <span className="flex items-end gap-0.5" aria-hidden>
        {[1, 2, 3].map((n) => (
          <span key={n} className={`w-1.5 rounded-sm ${n <= bars ? "bg-success" : "bg-border"}`} style={{ height: 6 + n * 4 }} />
        ))}
      </span>
      <span className="text-xs font-semibold text-foreground">{label}</span>
    </div>
  );
}
