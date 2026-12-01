import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight, Heart, TrendingUp, Users, type LucideIcon } from "lucide-react";
import ctaAthlete from "@/assets/cta-athlete.jpg";
import { PlayerCardFront } from "./cards/PlayerCard";
import { SAMPLE_CARDS } from "./cards/sampleCards";

// Sample cards fanned out in the hero (a mentor between two athletes).
const HERO_CARDS = ["a-sam", "m-maya", "a-ava"]
  .map((id) => SAMPLE_CARDS.find((card) => card.id === id))
  .filter((card) => card !== undefined);

const FEATURES: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Heart,
    title: "Mental health",
    body: "Talk to mentors who know what it's like to balance training, classes, and everything else.",
  },
  {
    icon: TrendingUp,
    title: "Career moves",
    body: "Get real advice on internships, interviews, and first jobs from people who made the jump.",
  },
  {
    icon: Users,
    title: "Life after sports",
    body: "Your last game isn't the end. Plan what's next with former student-athletes who've been there.",
  },
];

const STEPS = [
  { title: "Make your card", body: "Tell us your sport, your goals, and what you want help with." },
  { title: "Get matched", body: "We pair you with alumni mentors who played and studied what you do." },
  { title: "Start talking", body: "Request an intro and start your second half with someone in your corner." },
];

/** Section heading in the brand style: Anton, white with a blue ending. */
function Headline({ white, blue, className = "" }: { white: string; blue: string; className?: string }) {
  return (
    <h2 className={`font-display uppercase leading-[0.95] tracking-wide text-foreground ${className}`}>
      {white} <span className="text-brand-blue">{blue}</span>
    </h2>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-label text-sm font-extrabold tracking-wide text-brand-blue">{children}</p>;
}

export function Home() {
  return (
    <div className="bg-brand-navy text-foreground">
      {/* Hero */}
      <section className="relative overflow-hidden px-4 pt-16 pb-20 md:pt-24 md:pb-28">
        {/* Soft blue glow + diagonal stripes, echoing the logo */}
        <div className="pointer-events-none absolute -top-40 right-[-10%] h-[36rem] w-[36rem] rounded-full bg-brand-blue/15 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(115deg,transparent_0px,transparent_60px,rgba(54,163,220,0.04)_60px,rgba(54,163,220,0.04)_62px)]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <Eyebrow>For NC State student-athletes · Built with alumni</Eyebrow>
            <h1 className="mt-5 font-display text-6xl uppercase leading-[0.9] tracking-wide sm:text-7xl lg:text-8xl">
              Win beyond
              <br />
              <span className="text-brand-blue">the game.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted md:text-xl">
              Second Half matches student-athletes with alumni mentors who played too, for mental health, careers,
              and life after sports.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/signup"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-blue px-6 py-3.5 font-label font-extrabold text-brand-navy transition-transform hover:-translate-y-0.5"
              >
                Get your card <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/cards"
                className="inline-flex items-center justify-center rounded-xl border border-brand-line px-6 py-3.5 font-label font-extrabold text-foreground transition-colors hover:border-brand-blue hover:bg-brand-navy-raised"
              >
                See the player cards
              </Link>
            </div>
          </div>

          {/* Fanned player cards */}
          <Link to="/cards" aria-label="See the player cards" className="group relative mx-auto hidden h-[22rem] w-[30rem] sm:block">
            {HERO_CARDS.map((card, i) => (
              <div
                key={card.id}
                className={`absolute top-0 left-1/2 aspect-[5/7] w-56 transition-transform duration-300 ${
                  [
                    "-translate-x-[105%] rotate-[-10deg] translate-y-6 group-hover:-translate-x-[115%]",
                    "-translate-x-1/2 z-10 group-hover:-translate-y-2",
                    "translate-x-[5%] rotate-[10deg] translate-y-6 group-hover:translate-x-[15%]",
                  ][i]
                }`}
              >
                <PlayerCardFront card={card} />
              </div>
            ))}
          </Link>
        </div>
      </section>

      {/* Why */}
      <section className="border-t border-brand-line bg-[var(--brand-navy-alt)] px-4 py-20 md:py-24">
        <div className="mx-auto max-w-7xl">
          <Eyebrow>Why Second Half</Eyebrow>
          <Headline white="Made by athletes," blue="for athletes." className="mt-3 text-5xl md:text-6xl" />
          <p className="mt-5 max-w-2xl text-lg text-muted">
            Student-athletes carry a schedule most people never see. Our mentors already know it.
          </p>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="rounded-2xl border border-brand-line bg-brand-navy-raised p-7 transition-colors hover:border-brand-blue"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-blue/15 text-brand-blue">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-6 font-display text-3xl uppercase tracking-wide">{title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-brand-line px-4 py-20 md:py-24">
        <div className="mx-auto max-w-7xl">
          <Eyebrow>How it works</Eyebrow>
          <Headline white="Three plays." blue="That's it." className="mt-3 text-5xl md:text-6xl" />

          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="border-t-2 border-brand-blue pt-6">
                <span className="font-display text-6xl leading-none text-brand-blue/40">0{i + 1}</span>
                <h3 className="mt-3 font-display text-3xl uppercase tracking-wide">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section
        className="bg-cover bg-center px-4 py-24 text-center"
        style={{
          backgroundImage: `linear-gradient(color-mix(in srgb, var(--brand-navy) 88%, transparent), color-mix(in srgb, var(--brand-navy) 88%, transparent)), url(${ctaAthlete})`,
        }}
      >
        <div className="mx-auto max-w-4xl">
          <Headline white="Ready for your" blue="second half?" className="text-5xl md:text-7xl" />
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted md:text-xl">
            Connect with former athletes who already made the jump from sports to a career.
          </p>
          <Link
            to="/signup"
            className="mt-9 inline-flex items-center gap-2 rounded-xl bg-foreground px-7 py-3.5 font-label font-extrabold text-background transition-transform hover:-translate-y-0.5"
          >
            Get started <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
