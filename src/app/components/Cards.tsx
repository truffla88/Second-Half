import { useMemo, useState } from "react"
import { Link } from "react-router"
import { ArrowRight, Printer } from "lucide-react"
import { toast } from "sonner"
import { Logo } from "./Logo"
import {
  BlankPlayerCard,
  PlayerCard,
  PlayerCardBack,
  PlayerCardFront,
  CardPhoto,
} from "./cards/PlayerCard"
import { CardEditor } from "./cards/CardEditor"
import { MatchPanel } from "./cards/MatchPanel"
import { matchMentors } from "./cards/matching"
import { useLiveMatches } from "./cards/useLiveMatches"
import { SAMPLE_CARDS, type CardRole } from "./cards/sampleCards"
import { ConnectDialog } from "./connect/ConnectDialog"

type Filter = "all" | CardRole

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "mentor", label: "Alumni mentors" },
  { value: "athlete", label: "Student-athletes" },
]

// Mentors first in the roster.
const ROSTER = [...SAMPLE_CARDS].sort((a, b) => (a.role === b.role ? 0 : a.role === "mentor" ? -1 : 1))
const ATHLETES = SAMPLE_CARDS.filter((card) => card.role === "athlete")
const MENTORS = SAMPLE_CARDS.filter((card) => card.role === "mentor")

/** Each pair prints two blank "My Second Half" cards for the booth activity. */
const BLANK_PAIRS_TO_PRINT = 2

const firstName = (name: string) => name.split(" ")[0]

/**
 * Public page (no login needed). Signed-in users see their own card and real matches they can connect with.
 * Everyone else sees sample cards: pick a student-athlete and see the mentors it matches with.
 */
export function Cards({ embedded = false }: { embedded?: boolean }) {
  const [athleteId, setAthleteId] = useState(ATHLETES[0].id)
  const [requested, setRequested] = useState<Set<string>>(new Set())
  const [filter, setFilter] = useState<Filter>("all")
  const [composeId, setComposeId] = useState<string | null>(null)
  const live = useLiveMatches()
  // Signed-in members land straight on their own card.
  const showMine = live.status === "ready"

  const athlete = ATHLETES.find((a) => a.id === athleteId) ?? ATHLETES[0]
  const matches = useMemo(() => matchMentors(athlete, MENTORS), [athlete])
  const visible = ROSTER.filter(
    (card) => filter === "all" || card.role === filter,
  )

  const requestIntro = (mentorId: string, mentorName: string) => {
    setRequested((prev) => new Set(prev).add(`${athlete.id}:${mentorId}`))
    toast.success(`Intro requested with ${mentorName}`, {
      description: `${firstName(mentorName)} gets ${firstName(athlete.name)}'s card and can reply. (Sample only, nothing was sent.)`,
    })
  }

  return (
    <div className="min-h-screen bg-background print:bg-white">
      {/* Print: letter landscape, fronts and backs side by side to cut out and fold. */}
      <style>
        {"@media print { @page { size: letter landscape; margin: 0.4in; } }"}
      </style>

      {/* ---- Screen view ---- */}
      <div className="print:hidden">
        {!embedded && (
        <header className="dark border-b border-border bg-black">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
            <Link to="/" className="flex items-center">
              <Logo size={36} theme="dark" />
            </Link>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground hover:border-primary hover:bg-card-raised"
              >
                <Printer className="h-4 w-4" />
                <span className="hidden sm:inline">Print cards</span>
              </button>
              {live.status !== "ready" && (
                <Link
                  to="/signup"
                  className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
                >
                  Get your card
                </Link>
              )}
            </div>
          </div>
        </header>
        )}

        <main className="mx-auto max-w-6xl px-6 py-10 md:py-14">
          {showMine && live.status === "ready" ? (
            <>
              {/* Signed in: your card and real matches */}
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                Your player card
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground md:text-5xl">
                Welcome back, {firstName(live.myCard.name)}!
              </h1>
              <p className="mt-4 text-base text-muted md:whitespace-nowrap md:text-lg">
                {live.isMentor
                  ? "Here are student-athletes you could help. Request an intro to start the conversation."
                  : "Here are the mentors who match your card. Request an intro to start the conversation."}
              </p>

              <section className="mt-10" aria-label="Your matches">
                <MatchPanel
                  card={live.myCard}
                  resizable
                  cardAction={<CardEditor me={live.me} onSave={live.saveCard} />}
                  title={
                    live.isMentor
                      ? "Athletes you could help"
                      : "Your top mentor matches"
                  }
                  subtitle="Matched on sport, major, school, and shared interests from your profile."
                  matches={live.matches}
                  isRequested={(id) => live.connected.has(id)}
                  onRequest={(id) => setComposeId(id)}
                  empty={
                    <>
                      No matches yet. Adding your sport, major and interests
                      helps.{" "}
                      <Link
                        to="/connect"
                        className="font-semibold text-primary hover:underline"
                      >
                        Browse everyone
                      </Link>
                    </>
                  }
                />
              </section>

              <ConnectDialog
                me={live.me}
                target={live.candidates.find((p) => p.id === composeId) ?? null}
                onClose={() => setComposeId(null)}
                onSent={live.markConnected}
              />
            </>
          ) : (
            <>
              {/* Intro */}
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                Player cards
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground md:text-5xl">
                Every athlete has a second half.
                <br className="hidden md:block" /> Find the mentor who's played
                it.
              </h1>
              <p className="mt-4 max-w-2xl text-base text-muted md:text-lg">
                Pick a student-athlete's card to see the alumni mentors they
                match with, and why.
              </p>
              <p className="mt-3 text-xs text-muted">
                Sample profiles of made-up people.
              </p>
              <SignInNote status={live.status} />

              {/* Step 1: pick an athlete */}
              <section className="mt-10" aria-labelledby="pick-athlete">
                <h2
                  id="pick-athlete"
                  className="text-sm font-semibold uppercase tracking-widest text-muted"
                >
                  1 · Pick a student-athlete
                </h2>
                <div
                  className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
                  role="radiogroup"
                  aria-label="Student-athletes"
                >
                  {ATHLETES.map((a) => {
                    const selected = a.id === athlete.id
                    return (
                      <button
                        key={a.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setAthleteId(a.id)}
                        className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-colors ${
                          selected
                            ? "border-primary bg-primary/10 ring-1 ring-primary"
                            : "border-border bg-card hover:border-primary/50 hover:bg-card-raised"
                        }`}
                      >
                        <span className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-[#0f3a6b] via-[#1f6fb8] to-[#0b1a33]">
                          <CardPhoto name={a.name} photo={a.photo} className="h-full w-full" initialsClassName="text-lg" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-foreground">
                            {a.name}
                          </span>
                          <span className="block truncate text-sm text-muted">
                            {a.sport} · {a.classYear}
                          </span>
                          <span className="block truncate text-xs text-muted">
                            {a.profession}
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>

              {/* Step 2: their card + mentor matches */}
              <section className="mt-10" aria-labelledby="matches">
                <h2
                  id="matches"
                  className="text-sm font-semibold uppercase tracking-widest text-muted"
                >
                  2 · Connect with a mentor
                </h2>
                <div className="mt-3">
                  <MatchPanel
                    card={athlete}
                    title={`${firstName(athlete.name)}'s top mentor matches`}
                    subtitle={`Matched on career goal, sport, major, and what ${firstName(athlete.name)} wants help with.`}
                    count={`${matches.length} of ${MENTORS.length} mentors`}
                    matches={matches}
                    isRequested={(mentorId) =>
                      requested.has(`${athlete.id}:${mentorId}`)
                    }
                    onRequest={requestIntro}
                    empty="No mentor matches yet. More mentors join every season."
                  />
                </div>
              </section>

              {/* CTA */}
              <section className="mt-10 flex flex-col items-start justify-between gap-4 rounded-3xl bg-gradient-to-br from-[#13294b] via-[#1d3f72] to-[#0b1a33] p-6 text-white md:flex-row md:items-center md:p-8">
                <div>
                  <p className="text-xl font-bold md:text-2xl">
                    Want your own card and real matches?
                  </p>
                  <p className="mt-1 text-white/70">
                    NC State student-athletes sign up with their @ncsu.edu
                    email.
                  </p>
                </div>
                <Link
                  to="/signup"
                  className="flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 font-semibold text-[#0b1a33] hover:bg-white/90"
                >
                  Get your card <ArrowRight className="h-4 w-4" />
                </Link>
              </section>
            </>
          )}

          {/* Roster: sample cards, only for signed-out visitors */}
          {!showMine && (
          <section className="mt-16" aria-labelledby="all-cards">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2
                  id="all-cards"
                  className="text-2xl font-bold text-foreground"
                >
                  The full roster
                </h2>
                <p className="mt-1 text-muted">
                  Tap any card to flip it and read the scouting report.
                </p>
              </div>
              <div
                className="flex gap-1 rounded-xl border border-border bg-card p-1"
                role="group"
                aria-label="Filter cards"
              >
                {FILTERS.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setFilter(value)}
                    aria-pressed={filter === value}
                    className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                      filter === value
                        ? "bg-primary text-primary-foreground"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] justify-items-center gap-8">
              {visible.map((card) => (
                <PlayerCard key={card.id} card={card} />
              ))}
            </div>
          </section>
          )}
        </main>
      </div>

      {/* ---- Print view ---- */}
      <div className="hidden print:block [print-color-adjust:exact] [-webkit-print-color-adjust:exact]">
        <div className="grid grid-cols-2 gap-x-[0.4in] gap-y-[0.3in]">
          {SAMPLE_CARDS.map((card) => (
            <div key={card.id} className="flex break-inside-avoid">
              <div className="h-[3.5in] w-[2.5in]">
                <PlayerCardFront card={card} />
              </div>
              <div className="h-[3.5in] w-[2.5in] border-l border-dashed border-gray-400">
                <PlayerCardBack card={card} />
              </div>
            </div>
          ))}
          {Array.from({ length: BLANK_PAIRS_TO_PRINT }, (_, i) => (
            <div
              key={`blank-${i}`}
              className="flex break-inside-avoid gap-[0.2in]"
            >
              <div className="h-[3.5in] w-[2.5in]">
                <BlankPlayerCard />
              </div>
              <div className="h-[3.5in] w-[2.5in]">
                <BlankPlayerCard />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Under the intro: tells signed-out or half-set-up visitors how to get their own matches. */
function SignInNote({
  status,
}: {
  status: "loading" | "signedOut" | "noProfile" | "error"
}) {
  const note =
    status === "signedOut"
      ? {
          text: "Already a member? Log in to see your own card and real matches.",
          link: "/login",
          label: "Log in",
        }
      : status === "noProfile"
        ? {
            text: "Finish your profile to get your own card and real matches.",
            link: "/onboarding",
            label: "Finish profile",
          }
        : status === "error"
          ? {
              text: "We couldn't load your matches right now. Showing sample cards instead.",
              link: "/connect",
              label: "Go to Connect",
            }
          : null
  if (!note) return null

  return (
    <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
      {note.text}
      <Link
        to={note.link}
        className="flex items-center gap-1 font-semibold text-primary hover:underline"
      >
        {note.label} <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </p>
  )
}
