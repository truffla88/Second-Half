import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation } from "react-router";
import {
  Bell, CheckCircle2, Heart, MessageCircle, Search, Target, TrendingUp, UserCheck, Users,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest, getSession } from "/utils/api";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsList, TabsTrigger } from "./ui/tabs";
import { ProfileCard } from "./connect/ProfileCard";
import { ConnectDialog } from "./connect/ConnectDialog";
import { SAMPLE_PROFILES, filterSampleProfiles, isSampleId, sampleCandidatesFor } from "./connect/sampleProfiles";
import { rankMatches } from "./connect/scoreMatch";
import { getSavedSamples, notifySaved, toggleSavedSample } from "./savedStore";
import { isMentorProfile } from "./cards/liveCards";
import {
  EXPERTISE_OPTIONS, PEER_GOAL_OPTIONS, SPORT_OPTIONS,
  type Circle, type Notification, type UserProfile, type ViewMode,
} from "./connect/types";

export function Connect() {
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("mentors");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSport, setFilterSport] = useState("all");
  const [filterExpertise, setFilterExpertise] = useState("all");

  const [suggestions, setSuggestions] = useState<UserProfile[]>([]);
  const [searchResults, setSearchResults] = useState<UserProfile[]>([]);
  const [savedUsers, setSavedUsers] = useState<string[]>([]);
  const [connectedUsers, setConnectedUsers] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [userCircles, setUserCircles] = useState<string[]>([]);
  const [me, setMe] = useState<UserProfile | null>(null);
  const [composeTo, setComposeTo] = useState<UserProfile | null>(null);
  const [savedReal, setSavedReal] = useState<UserProfile[]>([]);
  const savedRef = useRef<HTMLElement>(null);
  const { search } = useLocation();

  // ---- Loading data -------------------------------------------------------

  useEffect(() => {
    loadAll();
  }, []);

  // Re-run the search once data has loaded and whenever a filter changes.
  useEffect(() => {
    if (!loading) performSearch();
  }, [loading, searchTerm, filterSport, filterExpertise, viewMode]);

  // The sidebar's "Saved" link brings people straight to their saved list.
  useEffect(() => {
    if (!loading && new URLSearchParams(search).get("saved") === "1") {
      savedRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [loading, search]);

  const loadAll = async () => {
    try {
      const session = await getSession();
      if (!session) return;
      const token = session.access_token;

      await Promise.all([
        loadInto(token, `/profile/${session.user.id}`, (d) => setMe(d.profile ?? null)),
        loadInto(token, "/suggestions", (d) => setSuggestions(d.suggestions || [])),
        loadInto(token, "/saved", (d) => {
          const real: UserProfile[] = d.saved || [];
          setSavedReal(real);
          setSavedUsers([...real.map((u) => u.id), ...getSavedSamples()]);
        }),
        loadInto(token, "/connections", (d) => setConnectedUsers(d.connections.map((u: UserProfile) => u.id))),
        loadInto(token, "/notifications", (d) => setNotifications(d.notifications || [])),
        loadCircles(token),
      ]);
    } catch (error) {
      console.error("Error loading Connect data:", error);
    } finally {
      setLoading(false);
    }
  };

  /** GETs one endpoint and hands the JSON to `apply`. Errors are logged, not thrown. */
  const loadInto = async (token: string, path: string, apply: (data: any) => void) => {
    try {
      const response = await apiRequest(path, { token });
      if (response.ok) apply(await response.json());
    } catch (error) {
      console.error(`Error loading ${path}:`, error);
    }
  };

  const loadCircles = (token: string) =>
    loadInto(token, "/circles", (d) => {
      setCircles(d.circles || []);
      setUserCircles(d.userCircles || []);
    });

  const performSearch = async () => {
    try {
      const session = await getSession();
      if (!session) return;

      const response = await apiRequest("/search", {
        method: "POST",
        token: session.access_token,
        body: { searchTerm, filterSport, filterExpertise },
      });

      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.results || []);
      } else {
        console.error("Search error:", await response.text());
      }
    } catch (error) {
      console.error("Error performing search:", error);
    }
  };

  // ---- Actions ------------------------------------------------------------

  // Connect opens a message box with a suggested note. The request goes out together with the message.
  const startConnect = (targetUserId: string) => {
    const person = [...searchResults, ...suggestions, ...SAMPLE_PROFILES].find((p) => p.id === targetUserId);
    if (person) setComposeTo(person);
  };

  const handleSave = async (targetUserId: string) => {
    if (isSampleId(targetUserId)) {
      const nowSaved = toggleSavedSample(targetUserId);
      setSavedUsers((prev) => (nowSaved ? [...prev, targetUserId] : prev.filter((id) => id !== targetUserId)));
      toast.success(nowSaved ? "Saved for later!" : "Removed from saved");
      return;
    }
    try {
      const session = await getSession();
      if (!session) return;

      const response = await apiRequest("/save", {
        method: "POST",
        token: session.access_token,
        body: { targetUserId },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.saved) {
          setSavedUsers((prev) => [...prev, targetUserId]);
          toast.success("Saved for later!");
        } else {
          setSavedUsers((prev) => prev.filter((id) => id !== targetUserId));
          toast.success("Removed from saved");
        }
        notifySaved();
      }
    } catch (error) {
      console.error("Error saving:", error);
      toast.error("Failed to save. Please try again.");
    }
  };

  const handleJoinCircle = async (circleId: string) => {
    try {
      const session = await getSession();
      if (!session) return;

      const response = await apiRequest("/circles/join", {
        method: "POST",
        token: session.access_token,
        body: { circleId },
      });

      if (response.ok) {
        setUserCircles((prev) => [...prev, circleId]);
        toast.success("Joined circle!");
        await loadCircles(session.access_token);
      }
    } catch (error) {
      console.error("Error joining circle:", error);
      toast.error("Failed to join circle. Please try again.");
    }
  };

  // ---- Rendering ----------------------------------------------------------

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted">Loading...</p>
      </div>
    );
  }

  const renderProfile = (profile: UserProfile, showMatchScore = false) => (
    <ProfileCard
      key={profile.id}
      profile={profile}
      variant={viewMode}
      isConnected={connectedUsers.includes(profile.id)}
      isSaved={savedUsers.includes(profile.id)}
      showMatchScore={showMatchScore}
      onConnect={startConnect}
      onSave={handleSave}
    />
  );

  const isMentors = viewMode === "mentors";
  const secondFilterOptions = isMentors ? EXPERTISE_OPTIONS : PEER_GOAL_OPTIONS;

  // Real members first, then the hardcoded sample people (until there are more real members).
  const sampleResults = filterSampleProfiles(viewMode, searchTerm, filterSport, filterExpertise);
  const allResults = [...searchResults, ...sampleResults];
  // Score real members and sample people the same way, against the profile saved in Supabase.
  const topSuggestions = isMentors ? rankMatches(me, [...suggestions, ...sampleCandidatesFor(me)], 3) : [];

  // Everyone the member saved, from every list we know about.
  const known = new Map<string, UserProfile>();
  for (const p of [...SAMPLE_PROFILES, ...suggestions, ...searchResults, ...savedReal]) known.set(p.id, p);
  const savedProfiles = savedUsers.map((id) => known.get(id)).filter((p): p is UserProfile => !!p);

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Recent activity */}
        {notifications.length > 0 && (
          <Card className="bg-card border-border border-l-4 border-l-primary">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-primary" />
                <div className="flex-1">
                  <p className="text-sm text-foreground font-semibold">Recent activity</p>
                  <div className="flex gap-4 mt-2 flex-wrap">
                    {notifications.slice(0, 3).map((notif) => (
                      <div key={notif.id} className="flex items-center gap-2 text-sm text-muted">
                        {notif.type === "connection" && <UserCheck className="w-4 h-4 text-success" />}
                        {notif.type === "message" && <MessageCircle className="w-4 h-4 text-primary" />}
                        {notif.type === "recommendation" && <Target className="w-4 h-4 text-primary" />}
                        <span>{notif.message}</span>
                        <span className="text-muted text-xs">{notif.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
            Connect
          </h1>
          <p className="text-lg text-muted">Find alumni mentors and fellow student-athletes at NC State.</p>
        </div>

        {/* Mentors / Peers toggle */}
        <Card className="bg-card border-border">
          <CardContent className="p-4">
            <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
              <TabsList className="grid w-full max-w-md grid-cols-2 bg-card-raised">
                <TabsTrigger value="mentors" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Mentors
                </TabsTrigger>
                <TabsTrigger value="peers" className="data-[state=active]:bg-peer data-[state=active]:text-primary-foreground">
                  <Users className="w-4 h-4 mr-2" />
                  Peers
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </CardContent>
        </Card>

        {/* Saved */}
        {savedProfiles.length > 0 && (
          <section ref={savedRef} className="space-y-4 scroll-mt-6">
            <SectionHeader
              icon={<Heart className="w-6 h-6 text-primary" />}
              iconBg="bg-primary/15"
              title="Saved"
              subtitle={`${savedProfiles.length} saved for later`}
            />
            <div className="space-y-3">
              {savedProfiles.map((p) => (
                <ProfileCard
                  key={p.id}
                  profile={p}
                  variant={isMentorProfile(p) ? "mentors" : "peers"}
                  isConnected={connectedUsers.includes(p.id)}
                  isSaved
                  onConnect={startConnect}
                  onSave={handleSave}
                />
              ))}
            </div>
          </section>
        )}

        {/* Top recommendations (mentors) */}
        {isMentors && topSuggestions.length > 0 && (
          <section className="space-y-4">
            <SectionHeader
              icon={<Target className="w-6 h-6 text-primary" />}
              iconBg="bg-primary/15"
              title="Recommended for you"
              subtitle="Matched on your sport, major, and goals"
            />
            <div className="space-y-3">{topSuggestions.map((p) => renderProfile(p, true))}</div>
          </section>
        )}

        {/* Goal-oriented circles (peers) */}
        {!isMentors && circles.length > 0 && (
          <section className="space-y-4">
            <SectionHeader
              icon={<Target className="w-6 h-6 text-peer" />}
              iconBg="bg-peer/15"
              title="Circles"
              subtitle="Small groups of peers working toward the same goal"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {circles.map((circle) => {
                const isJoined = userCircles.includes(circle.id);
                return (
                  <Card key={circle.id} className="bg-card border-border hover:border-peer transition-all">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-bold text-foreground mb-1">{circle.name}</h3>
                          <Badge variant="outline" className="border-peer text-peer text-xs">
                            {circle.category}
                          </Badge>
                        </div>
                        {isJoined && <CheckCircle2 className="w-5 h-5 text-success" />}
                      </div>
                      <p className="text-sm text-muted mb-3">{circle.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted">{circle.members} members</span>
                        {!isJoined && (
                          <Button size="sm" variant="peer" onClick={() => handleJoinCircle(circle.id)}>
                            Join
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        )}

        {/* Search */}
        <section className="space-y-4">
          <SectionHeader
            icon={<Search className="w-6 h-6 text-muted" />}
            iconBg="bg-card-raised"
            title={isMentors ? "Browse mentors" : "Browse peers"}
            subtitle={
              isMentors
                ? "Search by name, industry, or sport"
                : "Find people in your major or with similar goals"
            }
          />

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />
                  <Input
                    placeholder={`Search by name, ${isMentors ? "industry, role" : "major, interests"}...`}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-card-raised border-border text-foreground placeholder:text-muted"
                  />
                </div>

                <FilterSelect
                  value={filterSport}
                  onChange={setFilterSport}
                  placeholder="Filter by sport"
                  allLabel="All Sports"
                  options={SPORT_OPTIONS}
                />

                <FilterSelect
                  value={filterExpertise}
                  onChange={setFilterExpertise}
                  placeholder={isMentors ? "Filter by expertise" : "Filter by goal"}
                  allLabel={isMentors ? "All Expertise" : "All Goals"}
                  options={secondFilterOptions}
                />
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {allResults.length === 0 ? (
              <Card className="bg-card border-border">
                <CardContent className="py-12 text-center">
                  <Users className="w-12 h-12 text-muted mx-auto mb-4" />
                  <p className="text-muted text-lg">No one matches that search</p>
                  <p className="text-muted text-sm mt-2">Try removing a filter.</p>
                </CardContent>
              </Card>
            ) : (
              allResults.map((p) => renderProfile(p))
            )}
          </div>
        </section>
      </div>

      <ConnectDialog
        me={me}
        target={composeTo}
        onClose={() => setComposeTo(null)}
        onSent={(id) => setConnectedUsers((prev) => [...prev, id])}
      />
    </div>
  );
}

function SectionHeader({ icon, iconBg, title, subtitle }: {
  icon: ReactNode; iconBg: string; title: string; subtitle: string;
}) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className={`p-2 rounded-lg ${iconBg}`}>{icon}</div>
      <div>
        <h2 className="text-2xl font-bold text-foreground">{title}</h2>
        <p className="text-sm text-muted">{subtitle}</p>
      </div>
    </div>
  );
}

function FilterSelect({ value, onChange, placeholder, allLabel, options }: {
  value: string; onChange: (v: string) => void; placeholder: string; allLabel: string; options: string[];
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="bg-card-raised border-border text-foreground">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className="bg-card-raised border-border">
        <SelectItem value="all">{allLabel}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option} value={option}>{option}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
