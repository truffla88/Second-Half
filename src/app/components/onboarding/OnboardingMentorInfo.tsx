import { useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Card } from "../ui/card";
import { Textarea } from "../ui/textarea";
import { DEFAULT_MEETING_MINUTES, MENTOR_TOPICS } from "../connect/types";
import { MinutePicker } from "../connect/MinutePicker";

interface OnboardingMentorInfoProps {
  /** "Alumnus/a", "Employer", "Faculty/Staff" or "Sector Ambassador" */
  userType: string;
  /** Already collected on the experience step, so we don't ask twice. */
  initial: { jobTitle?: string; company?: string; linkedinUrl?: string };
  onComplete: (data: any) => void;
  onBack: () => void;
}

/** Matches the quote space on the player card. */
const WHY_MAX = 200;
const inputClass = "bg-card-raised border-border text-foreground placeholder:text-muted";

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-foreground/80">{label}</Label>
      {children}
    </div>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="border-b border-border pb-2 text-xl text-foreground">{children}</h2>;
}

/** The last onboarding step for mentors: what they do now, how they can help, and when to reach them. */
export function OnboardingMentorInfo({ userType, initial, onComplete, onBack }: OnboardingMentorInfoProps) {
  const alumnus = userType === "Alumnus/a";
  const [form, setForm] = useState({
    whyConnect: "",
    jobTitle: initial.jobTitle ?? "",
    company: initial.company ?? "",
    sector: "",
    sport: "",
    major: "",
    graduationYear: "",
    university: alumnus ? "NC State" : "",
    location: "",
    linkedinUrl: initial.linkedinUrl ?? "",
    bestTime: "",
  });
  const [topics, setTopics] = useState<string[]>([]);
  const [meetingMinutes, setMeetingMinutes] = useState(DEFAULT_MEETING_MINUTES);

  const bind = (key: keyof typeof form) => ({
    id: `mentor-${key}`,
    value: form[key],
    className: inputClass,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value })),
  });

  const toggleTopic = (topic: string) =>
    setTopics((prev) => (prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()])) as typeof form;
    onComplete({
      ...clean,
      expertise: topics,
      meetingMinutes,
      visibility: "everyone",
      // Shown on the back of their player card
      ...(clean.bestTime ? { card: { bestTime: clean.bestTime } } : {}),
    });
  };

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-3xl md:text-4xl text-foreground">
            {alumnus ? "Tell students about your second half" : "Tell students how you can help"}
          </h1>
          <p className="text-lg text-foreground/80">
            This is what student-athletes see on your player card and profile.
          </p>
        </div>

        <Card className="bg-card-raised border-border p-6">
          <form onSubmit={submit} className="space-y-8">
            <div className="space-y-2 border border-primary bg-primary/20 p-4">
              <Label htmlFor="mentor-whyConnect" className="text-primary font-semibold">
                Why do you want to mentor?
              </Label>
              <Textarea
                {...bind("whyConnect")}
                maxLength={WHY_MAX}
                className={`${inputClass} min-h-[90px]`}
                placeholder="e.g., Sports taught me how to work for a goal. I want to help athletes carry that into their careers."
              />
              <p className="text-right text-xs text-primary">{form.whyConnect.length}/{WHY_MAX}</p>
            </div>

            <section className="space-y-4">
              <SectionTitle>What you do now</SectionTitle>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field id="mentor-jobTitle" label="Job title">
                  <Input {...bind("jobTitle")} placeholder="e.g., Product Manager" />
                </Field>
                <Field id="mentor-company" label="Company">
                  <Input {...bind("company")} placeholder="e.g., Red Hat" />
                </Field>
              </div>
              <Field id="mentor-sector" label="Industry">
                <Input {...bind("sector")} placeholder="e.g., Tech, Consulting, Healthcare, Finance" />
              </Field>
              <Field id="mentor-location" label="Where you're based">
                <Input {...bind("location")} placeholder="e.g., Raleigh, NC" />
              </Field>
            </section>

            {alumnus && (
              <section className="space-y-4">
                <SectionTitle>Your time at NC State</SectionTitle>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Field id="mentor-sport" label="Sport you played">
                    <Input {...bind("sport")} placeholder="e.g., Soccer" />
                  </Field>
                  <Field id="mentor-graduationYear" label="Graduation year">
                    <Input
                      {...bind("graduationYear")}
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="e.g., 2019"
                      onChange={(e) => setForm((f) => ({ ...f, graduationYear: e.target.value.replace(/\D/g, "") }))}
                    />
                  </Field>
                  <Field id="mentor-major" label="Major">
                    <Input {...bind("major")} placeholder="e.g., Business Administration" />
                  </Field>
                  <Field id="mentor-university" label="University">
                    <Input {...bind("university")} placeholder="NC State" />
                  </Field>
                </div>
              </section>
            )}

            <section className="space-y-3">
              <SectionTitle>What can you help with?</SectionTitle>
              <p className="text-sm text-muted">Pick as many as you like. We use these to match you with students.</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Topics you can help with">
                {MENTOR_TOPICS.map((topic) => {
                  const on = topics.includes(topic);
                  return (
                    <button
                      key={topic}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleTopic(topic)}
                      className={`border px-3 py-1.5 text-sm transition-colors ${
                        on
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-foreground/80 hover:border-primary"
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="space-y-4">
              <SectionTitle>Reaching you</SectionTitle>
              <Field id="mentor-bestTime" label="Best time to talk">
                <Input {...bind("bestTime")} maxLength={40} placeholder="e.g., Evenings, 15-min calls" />
              </Field>
              <div className="space-y-2">
                <Label className="text-foreground/80">How long is a first meeting?</Label>
                <MinutePicker value={meetingMinutes} onChange={setMeetingMinutes} label="Preferred meeting length" />
                <p className="text-xs text-muted">Students request this much of your time. Most mentors start with 15 minutes, and you can change it any time.</p>
              </div>
              <Field id="mentor-linkedinUrl" label="LinkedIn profile link (optional)">
                <Input {...bind("linkedinUrl")} type="url" placeholder="https://linkedin.com/in/yourprofile" />
              </Field>
            </section>

            <div className="flex justify-center gap-4 pt-2">
              <Button
                type="button"
                size="lg"
                variant="outline"
                className="border-border text-foreground/80 hover:bg-card-raised px-8 py-6 text-lg"
                onClick={onBack}
              >
                <ArrowLeft className="mr-2 h-5 w-5" />
                Back
              </Button>
              <Button type="submit" size="lg" className="bg-primary hover:bg-primary/90 text-white px-8 py-6 text-lg">
                Complete Setup
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
