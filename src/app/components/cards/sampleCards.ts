// Sample (made-up) people for the player-card mockups.
// Every card says "Sample profile" so nobody mistakes these for real mentors or athletes.
// Photos are stock placeholder portraits from randomuser.me (made for dummy data), not the people named.

export type CardRole = "mentor" | "athlete";

export interface CardStat {
  label: string;
  value: string;
}

export interface PlayerCardData {
  id: string;
  role: CardRole;
  name: string;
  /** Portrait URL. Cards show initials when it's missing or fails to load. */
  photo?: string;
  /** Job (mentors) or what they're studying toward (athletes) */
  profession: string;
  number: string;
  sport: string;
  position: string;
  /** "Class of 2019" for mentors, "Junior" for athletes */
  classYear: string;
  stats: [CardStat, CardStat, CardStat];
  /** Back of the card */
  quoteLabel: string;
  quote: string;
  tagsLabel: string;
  tags: string[];
  /** The path from sport to career (mentors) or where they're headed (athletes) */
  path: string[];
  bestTime: string;
  /** Bottom-right of the card. Defaults to "Sample profile". */
  footerNote?: string;
  /** Used to match student-athletes with mentors. Keep the words the same across cards so they match. */
  match: {
    major: string;
    /** Career field a mentor works in, or the one an athlete is aiming for ("Exploring" if unsure) */
    field: string;
    /** What a mentor can help with, or what an athlete wants help with */
    topics: string[];
  };
}

export const SAMPLE_CARDS: PlayerCardData[] = [
  {
    id: "m-jordan",
    role: "mentor",
    name: "Jordan Ellis",
    photo: "https://randomuser.me/api/portraits/men/32.jpg",
    profession: "Management consultant",
    number: "8",
    sport: "Soccer",
    position: "Midfielder",
    classYear: "Class of 2019",
    stats: [
      { label: "Seasons", value: "4" },
      { label: "Major", value: "Business" },
      { label: "Now", value: "Consulting" },
    ],
    quoteLabel: "Best advice",
    quote: "You already know how to watch film. Do the same with every interview.",
    tagsLabel: "Ask me about",
    tags: ["Case interviews", "Networking", "First job"],
    path: ["Soccer", "Analyst intern", "Consultant"],
    bestTime: "Evenings, 15-min calls",
    match: { major: "Business", field: "Consulting", topics: ["Case interviews", "Internships", "Networking"] },
  },
  {
    id: "m-maya",
    role: "mentor",
    name: "Maya Brooks",
    photo: "https://randomuser.me/api/portraits/women/44.jpg",
    profession: "Product manager",
    number: "4",
    sport: "Track & Field",
    position: "400m",
    classYear: "Class of 2017",
    stats: [
      { label: "Seasons", value: "4" },
      { label: "Major", value: "Comp Sci" },
      { label: "Now", value: "Product" },
    ],
    quoteLabel: "Best advice",
    quote: "Treat your career like a training block: small reps, every week.",
    tagsLabel: "Ask me about",
    tags: ["Tech careers", "Resumes", "Time management"],
    path: ["Track", "Software intern", "Product manager"],
    bestTime: "Weeknights or texts",
    match: { major: "Computer Science", field: "Tech", topics: ["Resumes", "Time management", "Internships"] },
  },
  {
    id: "m-priya",
    role: "mentor",
    name: "Priya Shah",
    photo: "https://randomuser.me/api/portraits/women/68.jpg",
    profession: "Physician assistant",
    number: "11",
    sport: "Gymnastics",
    position: "All-around",
    classYear: "Class of 2020",
    stats: [
      { label: "Seasons", value: "4" },
      { label: "Major", value: "Biology" },
      { label: "Now", value: "PA" },
    ],
    quoteLabel: "Best advice",
    quote: "Your practice schedule is proof you can handle PA school. Say that out loud.",
    tagsLabel: "Ask me about",
    tags: ["PA school", "Shadowing hours", "Applications"],
    path: ["Gymnastics", "Medical scribe", "Physician assistant"],
    bestTime: "Sunday afternoons",
    match: { major: "Biology", field: "Healthcare", topics: ["PA school", "Shadowing", "Applications"] },
  },
  {
    id: "m-marcus",
    role: "mentor",
    name: "Marcus Reed",
    photo: "https://randomuser.me/api/portraits/men/75.jpg",
    profession: "Civil engineer",
    number: "52",
    sport: "Football",
    position: "Linebacker",
    classYear: "Class of 2016",
    stats: [
      { label: "Seasons", value: "5" },
      { label: "Major", value: "Civil Eng." },
      { label: "Now", value: "Engineer" },
    ],
    quoteLabel: "Best advice",
    quote: "The last game ends. The work ethic doesn't. Point it somewhere new.",
    tagsLabel: "Ask me about",
    tags: ["Engineering", "Leaving sports", "Grad school"],
    path: ["Football", "Co-op", "Civil engineer"],
    bestTime: "Lunch breaks",
    match: { major: "Civil Engineering", field: "Engineering", topics: ["Leaving sports", "Grad school", "Career options"] },
  },
  {
    id: "a-sam",
    role: "athlete",
    name: "Sam Torres",
    photo: "https://randomuser.me/api/portraits/men/22.jpg",
    profession: "Business student",
    number: "17",
    sport: "Soccer",
    position: "Forward",
    classYear: "Junior",
    stats: [
      { label: "Year", value: "Junior" },
      { label: "Major", value: "Business" },
      { label: "Goal", value: "Consulting" },
    ],
    quoteLabel: "What I'm working on",
    quote: "Landing a summer internship without missing preseason.",
    tagsLabel: "Looking for",
    tags: ["Case prep", "Internship tips"],
    path: ["Soccer", "Internship", "Consulting"],
    bestTime: "Evenings after practice",
    match: { major: "Business", field: "Consulting", topics: ["Case interviews", "Internships"] },
  },
  {
    id: "a-riley",
    role: "athlete",
    name: "Riley Chen",
    photo: "https://randomuser.me/api/portraits/women/26.jpg",
    profession: "Pre-PA biology student",
    number: "3",
    sport: "Gymnastics",
    position: "Bars",
    classYear: "Sophomore",
    stats: [
      { label: "Year", value: "Soph." },
      { label: "Major", value: "Biology" },
      { label: "Goal", value: "PA school" },
    ],
    quoteLabel: "What I'm working on",
    quote: "Fitting prerequisites and shadowing hours around practice.",
    tagsLabel: "Looking for",
    tags: ["Pre-PA advice", "Shadowing"],
    path: ["Gymnastics", "Prereqs", "PA school"],
    bestTime: "Wednesday evenings",
    match: { major: "Biology", field: "Healthcare", topics: ["PA school", "Shadowing", "Time management"] },
  },
  {
    id: "a-jalen",
    role: "athlete",
    name: "Jalen Price",
    photo: "https://randomuser.me/api/portraits/men/46.jpg",
    profession: "Sport management student",
    number: "22",
    sport: "Track & Field",
    position: "Sprints",
    classYear: "Senior",
    stats: [
      { label: "Year", value: "Senior" },
      { label: "Major", value: "Sport Mgmt" },
      { label: "Goal", value: "Exploring" },
    ],
    quoteLabel: "What I'm working on",
    quote: "Figuring out what's next after my last season this spring.",
    tagsLabel: "Looking for",
    tags: ["Career options", "Someone who's been there"],
    path: ["Track", "Last season", "Not sure yet"],
    bestTime: "Evenings, by text",
    match: { major: "Sport Management", field: "Exploring", topics: ["Leaving sports", "Career options", "Resumes"] },
  },
  {
    id: "m-andre",
    role: "mentor",
    name: "Andre Coleman",
    photo: "https://randomuser.me/api/portraits/men/86.jpg",
    profession: "Sports marketing director",
    number: "23",
    sport: "Basketball",
    position: "Guard",
    classYear: "Class of 2015",
    stats: [
      { label: "Seasons", value: "4" },
      { label: "Major", value: "Marketing" },
      { label: "Now", value: "Marketing" },
    ],
    quoteLabel: "Best advice",
    quote: "Your teammates are your first network. Keep calling them.",
    tagsLabel: "Ask me about",
    tags: ["Sports business", "Networking", "Personal brand"],
    path: ["Basketball", "Team intern", "Marketing director"],
    bestTime: "Tuesday mornings",
    match: { major: "Marketing", field: "Marketing", topics: ["Networking", "Internships", "Personal brand"] },
  },
  {
    id: "m-sofia",
    role: "mentor",
    name: "Sofia Ramirez",
    photo: "https://randomuser.me/api/portraits/women/65.jpg",
    profession: "Nurse practitioner",
    number: "9",
    sport: "Volleyball",
    position: "Libero",
    classYear: "Class of 2018",
    stats: [
      { label: "Seasons", value: "4" },
      { label: "Major", value: "Nursing" },
      { label: "Now", value: "NP" },
    ],
    quoteLabel: "Best advice",
    quote: "Clinicals feel like two-a-days. You've already trained for this.",
    tagsLabel: "Ask me about",
    tags: ["Nursing school", "Clinicals", "Burnout"],
    path: ["Volleyball", "ER nurse", "Nurse practitioner"],
    bestTime: "Weekend mornings",
    match: { major: "Nursing", field: "Healthcare", topics: ["Shadowing", "Time management", "Burnout"] },
  },
  {
    id: "a-ava",
    role: "athlete",
    name: "Ava Mitchell",
    photo: "https://randomuser.me/api/portraits/women/12.jpg",
    profession: "Nursing student",
    number: "14",
    sport: "Volleyball",
    position: "Outside hitter",
    classYear: "Junior",
    stats: [
      { label: "Year", value: "Junior" },
      { label: "Major", value: "Nursing" },
      { label: "Goal", value: "Healthcare" },
    ],
    quoteLabel: "What I'm working on",
    quote: "Getting through clinical rotations during conference play.",
    tagsLabel: "Looking for",
    tags: ["Clinicals advice", "Balance"],
    path: ["Volleyball", "Clinicals", "Nurse"],
    bestTime: "Sunday nights",
    match: { major: "Nursing", field: "Healthcare", topics: ["Time management", "Burnout"] },
  },
  {
    id: "a-tyler",
    role: "athlete",
    name: "Tyler Grant",
    photo: "https://randomuser.me/api/portraits/men/41.jpg",
    profession: "Marketing student",
    number: "5",
    sport: "Basketball",
    position: "Forward",
    classYear: "Sophomore",
    stats: [
      { label: "Year", value: "Soph." },
      { label: "Major", value: "Marketing" },
      { label: "Goal", value: "Sports biz" },
    ],
    quoteLabel: "What I'm working on",
    quote: "Building connections in sports business before my junior year.",
    tagsLabel: "Looking for",
    tags: ["Sports business", "Networking"],
    path: ["Basketball", "Internship", "Sports business"],
    bestTime: "Afternoons between classes",
    match: { major: "Marketing", field: "Marketing", topics: ["Networking", "Internships"] },
  },
];
