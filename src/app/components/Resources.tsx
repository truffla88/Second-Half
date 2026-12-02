import { useState } from "react";
import { ExternalLink, Phone, Search } from "lucide-react";
import { Input } from "./ui/input";

type Category = "NC State" | "Mental health" | "Career" | "National";

interface Resource {
  title: string;
  org: string;
  description: string;
  category: Category;
  url: string;
}

const CATEGORIES: ("All" | Category)[] = ["All", "NC State", "Mental health", "Career", "National"];

const RESOURCES: Resource[] = [
  {
    title: "Counseling Center",
    org: "NC State Division of Academic and Student Affairs",
    description:
      "Free, confidential counseling for enrolled students, including individual and group sessions and crisis support.",
    category: "NC State",
    url: "https://counseling.dasa.ncsu.edu/",
  },
  {
    title: "Career Development Center",
    org: "NC State",
    description:
      "Resume and cover letter reviews, mock interviews, career fairs, and access to the Handshake job board.",
    category: "NC State",
    url: "https://careers.ncsu.edu/",
  },
  {
    title: "Student Health Services",
    org: "NC State",
    description: "Primary care, mental health services, and wellness programs on campus.",
    category: "NC State",
    url: "https://studenthealth.dasa.ncsu.edu/",
  },
  {
    title: "Healthy Pack",
    org: "NC State",
    description: "Wellness education on stress, sleep, nutrition, and healthy relationships.",
    category: "NC State",
    url: "https://healthypack.dasa.ncsu.edu/",
  },
  {
    title: "Disability Resource Office",
    org: "NC State",
    description: "Academic accommodations and support for students with documented disabilities, including injuries.",
    category: "NC State",
    url: "https://dro.dasa.ncsu.edu/",
  },
  {
    title: "NC State Alumni Association",
    org: "NC State",
    description: "Alumni networks, regional chapters, and events where you can meet people working in your field.",
    category: "NC State",
    url: "https://alumni.ncsu.edu/",
  },
  {
    title: "Wolfpack Athletics",
    org: "NC State Athletics",
    description: "Team news, schedules, and athletics department contacts, including student-athlete support staff.",
    category: "NC State",
    url: "https://gopack.com/",
  },
  {
    title: "988 Suicide & Crisis Lifeline",
    org: "988lifeline.org",
    description: "Call or text 988, any time, for free and confidential support if you or someone you know is in crisis.",
    category: "Mental health",
    url: "https://988lifeline.org/",
  },
  {
    title: "Crisis Text Line",
    org: "Crisis Text Line",
    description: "Text HOME to 741741 to reach a trained crisis counselor, 24/7.",
    category: "Mental health",
    url: "https://www.crisistextline.org/",
  },
  {
    title: "Handshake",
    org: "Handshake",
    description: "Job and internship listings from employers recruiting at your school. Log in with your NC State account.",
    category: "Career",
    url: "https://joinhandshake.com/",
  },
  {
    title: "LinkedIn Alumni Tool",
    org: "LinkedIn",
    description:
      "Search NC State's alumni page by company, city, and job title to find people to reach out to for a conversation.",
    category: "Career",
    url: "https://www.linkedin.com/school/north-carolina-state-university/people/",
  },
  {
    title: "NCAA Student-Athlete Resources",
    org: "NCAA",
    description: "Eligibility, health and safety, career, and life-after-sports programs from the NCAA.",
    category: "National",
    url: "https://www.ncaa.org/",
  },
];

export function Resources() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | Category>("All");

  const term = search.trim().toLowerCase();
  const visible = RESOURCES.filter(
    (r) =>
      (category === "All" || r.category === category) &&
      (!term || `${r.title} ${r.org} ${r.description}`.toLowerCase().includes(term)),
  );

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Resources</h1>
        <p className="mt-2 text-muted">Support on campus and beyond, for school, health, and what comes after sports.</p>

        <div className="mt-6 flex items-start gap-3 border border-border border-l-4 border-l-primary bg-card p-4">
          <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p className="text-sm text-foreground">
            In a crisis? Call or text <strong>988</strong>, or text <strong>HOME</strong> to <strong>741741</strong>. Both are free and
            open 24/7.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative md:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted" />
            <Input
              placeholder="Search resources"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border-border bg-card pl-9 text-foreground placeholder:text-muted"
            />
          </div>
          <div className="flex flex-wrap gap-1" role="group" aria-label="Filter resources">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                  category === c ? "bg-primary text-primary-foreground" : "text-muted hover:text-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-6 divide-y divide-border border-y border-border">
          {visible.length === 0 && <li className="py-10 text-center text-muted">Nothing matches that search.</li>}
          {visible.map((r) => (
            <li key={r.title}>
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start justify-between gap-6 py-5 hover:bg-card"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">{r.category}</p>
                  <h2 className="mt-1 text-lg font-semibold text-foreground group-hover:underline">{r.title}</h2>
                  <p className="text-sm text-muted">{r.org}</p>
                  <p className="mt-2 text-sm text-foreground/80">{r.description}</p>
                </div>
                <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-muted group-hover:text-primary" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
