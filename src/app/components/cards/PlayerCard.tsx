import { useState, type ReactNode } from "react";
import { ArrowRight, Clock, RotateCcw, Star, Trophy } from "lucide-react";
import type { CardRole, PlayerCardData } from "./sampleCards";

// Full class strings so Tailwind can find them.
const THEMES: Record<CardRole, {
  frame: string; panel: string; accent: string; badge: string; chip: string; label: string; tier: string;
}> = {
  mentor: {
    frame: "bg-gradient-to-br from-amber-200 via-yellow-500 to-amber-700",
    panel: "bg-gradient-to-br from-[#13294b] via-[#1d3f72] to-[#0b1a33]",
    accent: "text-amber-300",
    badge: "bg-amber-400 text-[#0b1a33]",
    chip: "border-amber-400/50 text-amber-100",
    label: "Alumni Mentor",
    tier: "Veteran",
  },
  athlete: {
    frame: "bg-gradient-to-br from-sky-200 via-blue-500 to-blue-900",
    panel: "bg-gradient-to-br from-[#0f3a6b] via-[#1f6fb8] to-[#0b1a33]",
    accent: "text-sky-300",
    badge: "bg-sky-300 text-[#0b1a33]",
    chip: "border-sky-300/50 text-sky-100",
    label: "Student-Athlete",
    tier: "Rookie",
  },
};

const STRIPES = "bg-[repeating-linear-gradient(135deg,rgba(255,255,255,0.06)_0px,rgba(255,255,255,0.06)_8px,transparent_8px,transparent_22px)]";

const initials = (name: string) => name.split(" ").map((part) => part[0]).join("").slice(0, 2);

/** A person's photo, or their initials when there's no photo or it fails to load. */
export function CardPhoto({ name, photo, className = "", initialsClassName = "text-xl" }: {
  name: string; photo?: string; className?: string; initialsClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (photo && !failed) {
    return (
      <img
        src={photo}
        alt=""
        loading="lazy"
        onError={() => setFailed(true)}
        className={`object-cover object-top ${className}`}
      />
    );
  }
  return (
    <span className={`flex items-center justify-center ${className}`}>
      <span className={`font-black italic leading-none tracking-tight text-white ${initialsClassName}`}>{initials(name)}</span>
    </span>
  );
}

/** Outer foil border + dark inner card, shared by both sides. */
function CardShell({ role, children }: { role: CardRole; children: ReactNode }) {
  return (
    <div className={`h-full w-full rounded-2xl p-[6px] shadow-xl ${THEMES[role].frame}`}>
      <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl bg-[#0b1a33] text-white">
        {children}
      </div>
    </div>
  );
}

export function PlayerCardFront({ card }: { card: PlayerCardData }) {
  const theme = THEMES[card.role];
  return (
    <CardShell role={card.role}>
      {/* Photo area */}
      <div className={`relative h-[50%] overflow-hidden ${theme.panel}`}>
        <div className={`absolute inset-0 ${STRIPES}`} />
        <span className="absolute -right-3 -bottom-8 text-[150px] leading-none font-black italic text-white/10 select-none">
          {card.number}
        </span>
        <CardPhoto
          name={card.name}
          photo={card.photo}
          className="absolute inset-0 h-full w-full"
          initialsClassName="text-7xl drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]"
        />
        {/* Keeps the badges and name plate readable over a photo */}
        {card.photo && (
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b1a33]/60 via-transparent to-[#0b1a33]/70" />
        )}
        <div className="absolute top-2 left-2 right-2 flex items-start justify-between">
          <div className="flex flex-col items-start gap-1">
            <span className={`rounded px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest ${theme.badge}`}>
              {theme.label}
            </span>
            <span className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${theme.accent}`}>
              {card.role === "mentor" ? <Star className="h-3 w-3 fill-current" /> : <Trophy className="h-3 w-3" />}
              {theme.tier}
            </span>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white/70 bg-[#0b1a33]/70 text-sm font-black">
            {card.number}
          </span>
        </div>
      </div>

      {/* Name plate */}
      <div className="relative -mt-4 px-3">
        <div className="-skew-x-6 bg-white px-3 py-1 shadow-lg">
          <p className="skew-x-6 truncate text-lg font-black uppercase italic leading-tight tracking-tight text-[#0b1a33]">
            {card.name}
          </p>
        </div>
      </div>
      <p className="mt-1.5 truncate px-3 text-[11px] font-bold text-white">{card.profession}</p>
      <p className="truncate px-3 text-[10px] font-semibold text-white/70">
        {[card.sport, card.position, card.classYear].filter(Boolean).join(" · ")}
      </p>

      {/* Stat line */}
      <div className="mx-3 mt-2 grid grid-cols-3 divide-x divide-white/15 rounded-lg bg-white/5">
        {card.stats.map((stat) => (
          <div key={stat.label} className="px-1 py-1.5 text-center">
            <p className={`text-[9px] font-bold uppercase tracking-widest ${theme.accent}`}>{stat.label}</p>
            <p className="text-[11px] leading-tight font-extrabold">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* What they can help with / want help with */}
      <div className="mx-3 mt-2">
        <p className={`text-[9px] font-bold uppercase tracking-widest ${theme.accent}`}>{card.tagsLabel}</p>
        {/* One row only: chips that don't fit are hidden so they never hit the footer. */}
        <div className="mt-1 flex max-h-[22px] flex-wrap gap-1 overflow-hidden">
          {card.tags.map((tag) => (
            <span key={tag} className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${theme.chip}`}>{tag}</span>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto flex items-center justify-between px-3 pb-2 text-[9px] uppercase tracking-widest text-white/50">
        <span className="font-black text-white/80">Second Half</span>
        <span>{card.footerNote ?? "Sample profile"}</span>
      </div>
    </CardShell>
  );
}

export function PlayerCardBack({ card }: { card: PlayerCardData }) {
  const theme = THEMES[card.role];
  return (
    <CardShell role={card.role}>
      <div className={`relative px-3 pt-3 pb-2 ${theme.panel}`}>
        <div className={`absolute inset-0 ${STRIPES}`} />
        <p className={`relative text-[10px] font-extrabold uppercase tracking-[0.25em] ${theme.accent}`}>Scouting report</p>
        <p className="relative truncate text-base font-black uppercase italic">{card.name}</p>
      </div>

      <div className="flex flex-1 flex-col gap-2 px-3 pt-2">
        <div>
          <p className={`text-[9px] font-bold uppercase tracking-widest ${theme.accent}`}>{card.quoteLabel}</p>
          <p className="mt-0.5 text-[11px] leading-snug italic text-white/90">"{card.quote}"</p>
        </div>

        <div>
          <p className={`text-[9px] font-bold uppercase tracking-widest ${theme.accent}`}>{card.tagsLabel}</p>
          <div className="mt-1 flex flex-wrap gap-1">
            {card.tags.map((tag) => (
              <span key={tag} className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${theme.chip}`}>{tag}</span>
            ))}
          </div>
        </div>

        <div>
          <p className={`text-[9px] font-bold uppercase tracking-widest ${theme.accent}`}>
            {card.role === "mentor" ? "The jump" : "Where I'm headed"}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px] font-bold">
            {card.path.map((step, i) => (
              <span key={step} className="flex items-center gap-1">
                {i > 0 && <ArrowRight className={`h-3 w-3 ${theme.accent}`} />}
                <span className="rounded bg-white/10 px-1.5 py-0.5">{step}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-start gap-1.5 text-[10px] leading-snug text-white/80">
          <Clock className={`mt-px h-3 w-3 shrink-0 ${theme.accent}`} />
          <span>Best time to talk: <span className="font-bold text-white">{card.bestTime}</span></span>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between px-3 pb-2 text-[9px] uppercase tracking-widest text-white/50">
        <span className="font-black text-white/80">Second Half</span>
        <span>{card.footerNote ?? "Sample profile"}</span>
      </div>
    </CardShell>
  );
}

/** A blank card visitors fill in by hand at the booth (print only). */
export function BlankPlayerCard() {
  const line = "border-b border-dashed border-white/40 h-5";
  return (
    <CardShell role="athlete">
      <div className={`relative px-3 pt-3 pb-3 ${THEMES.athlete.panel}`}>
        <div className={`absolute inset-0 ${STRIPES}`} />
        <p className="relative text-[10px] font-extrabold uppercase tracking-[0.25em] text-sky-300">Your card</p>
        <p className="relative text-xl font-black uppercase italic">My Second Half</p>
      </div>
      <div className="flex flex-1 flex-col gap-2 px-3 pt-3 text-[10px] font-bold uppercase tracking-widest text-sky-300">
        <div>Name<div className={line} /></div>
        <div>Sport or activity<div className={line} /></div>
        <div>What's next for me<div className={line} /><div className={line} /></div>
        <div>A mentor who could help<div className={line} /></div>
      </div>
      <div className="mt-auto px-3 pb-2 text-[9px] uppercase tracking-widest text-white/60">
        <span className="font-black text-white/80">Second Half</span> · Scan the QR code to get matched
      </div>
    </CardShell>
  );
}

/** Interactive card: click or tap to flip between the front and the scouting report. */
export function PlayerCard({ card }: { card: PlayerCardData }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="w-64">
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={`${card.name}, ${flipped ? "showing scouting report" : "showing front"}. Click to flip.`}
        className="group block w-full aspect-[5/7] rounded-2xl [perspective:1200px] text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-400"
      >
        <div
          className={`relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] ${
            flipped ? "[transform:rotateY(180deg)]" : ""
          }`}
        >
          <div className="absolute inset-0 [backface-visibility:hidden]">
            <PlayerCardFront card={card} />
          </div>
          <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <PlayerCardBack card={card} />
          </div>
        </div>
      </button>
      <p className="mt-2 flex items-center justify-center gap-1 text-xs text-muted">
        <RotateCcw className="h-3 w-3" /> Tap to flip
      </p>
    </div>
  );
}
