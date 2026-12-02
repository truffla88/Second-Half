import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Bell, Bookmark, Calendar, ChevronLeft, ChevronRight, Check, Target } from "lucide-react";
import { apiRequest, getSession } from "/utils/api";
import { SAVED_EVENT, getSavedJobs, getSavedSamples } from "../savedStore";
import { isMentorProfile } from "../cards/liveCards";
import { SAMPLE_PROFILES } from "../connect/sampleProfiles";
import type { UserProfile } from "../connect/types";

const GOALS = [
  { id: "find-mentors", label: "Find a mentor", to: "/connect" },
  { id: "resume-review", label: "Get my resume reviewed", to: "/career" },
  { id: "interview-prep", label: "Practice interviewing", to: "/resources" },
  { id: "network-alums", label: "Talk to 3 alumni", to: "/connect" },
];

const UPCOMING = [
  { title: "Career Fair", when: "Tomorrow, 2 PM", to: "/events" },
  { title: "Alumni Networking Mixer", when: "May 2, 6 PM", to: "/events" },
];

const profileCompletion = 65;
const newMessages = 2;

function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="border-b border-border px-5 py-5 last:border-b-0">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function EnhancedGoalsSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [done, setDone] = useState<string[]>(["find-mentors"]);
  const [savedMentors, setSavedMentors] = useState(0);
  const [savedJobs, setSavedJobs] = useState(0);

  // Real saved members come from the server, sample mentors and jobs from this browser.
  const loadCounts = useCallback(async () => {
    setSavedJobs(getSavedJobs().length);
    const sampleMentors = SAMPLE_PROFILES.filter((p) => getSavedSamples().includes(p.id) && isMentorProfile(p)).length;
    let realMentors = 0;
    try {
      const session = await getSession();
      if (session) {
        const res = await apiRequest("/saved", { token: session.access_token });
        if (res.ok) realMentors = ((await res.json()).saved as UserProfile[] ?? []).filter(isMentorProfile).length;
      }
    } catch (error) {
      console.error("Error loading saved count:", error);
    }
    setSavedMentors(realMentors + sampleMentors);
  }, []);

  useEffect(() => {
    loadCounts();
    window.addEventListener(SAVED_EVENT, loadCounts);
    return () => window.removeEventListener(SAVED_EVENT, loadCounts);
  }, [loadCounts]);

  const toggle = (id: string) =>
    setDone((prev) => (prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]));

  return (
    <aside
      className={`relative flex shrink-0 flex-col border-r border-border bg-card text-foreground transition-[width] duration-200 ${
        isCollapsed ? "w-14" : "w-64"
      }`}
    >
      {isCollapsed ? (
        <div className="flex flex-col items-center gap-5 pt-16 text-muted">
          <Link to="/onboarding" title="Profile" aria-label="Profile" className="hover:text-foreground">
            <Target className="h-4 w-4" />
          </Link>
          <Link to="/connect?saved=1" title="Saved" aria-label="Saved" className="hover:text-foreground">
            <Bookmark className="h-4 w-4" />
          </Link>
          <Link to="/inbox" title="Inbox" aria-label="Inbox" className="relative hover:text-foreground">
            <Bell className="h-4 w-4" />
            {newMessages > 0 && <span className="absolute -right-1 -top-1 h-2 w-2 bg-primary" />}
          </Link>
          <Link to="/events" title="Upcoming" aria-label="Upcoming" className="hover:text-foreground">
            <Calendar className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          <Section title="Profile" aside={<span className="text-xs text-muted">{profileCompletion}%</span>}>
            <div className="h-1 w-full bg-border">
              <div className="h-full bg-primary" style={{ width: `${profileCompletion}%` }} />
            </div>
            <Link to="/onboarding" className="mt-3 block text-xs font-medium text-primary hover:underline">
              Finish your profile
            </Link>
          </Section>

          <Section title="My goals" aside={<span className="text-xs text-muted">{done.length}/{GOALS.length}</span>}>
            <ul className="space-y-1">
              {GOALS.map((goal) => {
                const checked = done.includes(goal.id);
                return (
                  <li key={goal.id} className="flex items-center gap-3 py-1.5">
                    <button
                      type="button"
                      onClick={() => toggle(goal.id)}
                      aria-label={checked ? `Mark "${goal.label}" not done` : `Mark "${goal.label}" done`}
                      aria-pressed={checked}
                      className={`flex h-4 w-4 shrink-0 items-center justify-center border ${
                        checked ? "border-primary bg-primary text-primary-foreground" : "border-muted"
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </button>
                    <Link
                      to={goal.to}
                      className={`text-sm hover:text-primary hover:underline ${checked ? "text-muted line-through" : "text-foreground"}`}
                    >
                      {goal.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Section>

          <Section title="Saved">
            <ul className="text-sm">
              <li>
                <Link to="/connect?saved=1" className="flex items-center justify-between py-1.5 hover:text-primary">
                  <span>Mentors</span>
                  <span className="text-muted">{savedMentors}</span>
                </Link>
              </li>
              <li>
                <Link to="/career?saved=1" className="flex items-center justify-between py-1.5 hover:text-primary">
                  <span>Jobs</span>
                  <span className="text-muted">{savedJobs}</span>
                </Link>
              </li>
            </ul>
          </Section>

          <Section title="Inbox">
            <Link to="/inbox" className="flex items-center justify-between py-1.5 text-sm hover:text-primary">
              <span>{newMessages} unread messages</span>
              <ChevronRight className="h-4 w-4 text-muted" />
            </Link>
          </Section>

          <Section title="Coming up">
            <ul className="space-y-3">
              {UPCOMING.map((event) => (
                <li key={event.title}>
                  <Link to={event.to} className="block border-l-2 border-primary pl-3 hover:border-foreground">
                    <p className="text-sm font-medium">{event.title}</p>
                    <p className="text-xs text-muted">{event.when}</p>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/events" className="mt-4 block text-xs font-medium text-primary hover:underline">
              All events
            </Link>
          </Section>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsCollapsed(!isCollapsed)}
        aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="absolute -right-3 top-6 z-10 border border-border bg-card p-1 text-muted transition-colors hover:text-foreground"
      >
        {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </button>
    </aside>
  );
}
