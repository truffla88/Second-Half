import { useEffect, useState, type ReactNode } from "react";
import {
  Bell, CheckCircle2, MessageCircle, Search, Sparkles, Target, TrendingUp, UserCheck, Users,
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
import { SAMPLE_PROFILES, filterSampleProfiles, isSampleId } from "./connect/sampleProfiles";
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

  // ---- Loading data -------------------------------------------------------

  useEffect(() => {
    loadAll();
  }, []);

  // Re-run the search once data has loaded and whenever a filter changes.
  useEffect(() => {
    if (!loading) performSearch();
  }, [loading, searchTerm, filterSport, filterExpertise, viewMode]);

  const loadAll = async () => {
    try {
      const session = await getSession();
      if (!session) return;
      const token = session.access_token;

      await Promise.all([
        loadInto(token, "/suggestions", (d) => setSuggestions(d.suggestions || [])),
        loadInto(token, "/saved", (d) => setSavedUsers(d.saved.map((u: UserProfile) => u.id))),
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

  const handleConnect = async (targetUserId: string) => {
    if (isSampleId(targetUserId)) {
      setConnectedUsers((prev) => [...prev, targetUserId]);
      toast.success("Connection request sent! (Sample profile, nothing was sent.)");
      return;
    }
    try {
      const session = await getSession();
      if (!session) return;

      const response = await apiRequest("/connect", {
        method: "POST",
        token: session.access_token,
        body: { targetUserId },
      });

      if (response.ok) {
        setConnectedUsers((prev) => [...prev, targetUserId]);
        toast.success("Connection request sent!");
      }
    } catch (error) {
      console.error("Error connecting:", error);
      toast.error("Failed to connect. Please try again.");
    }
  };

  const handleSave = async (targetUserId: string) => {
    if (isSampleId(targetUserId)) {
      const wasSaved = savedUsers.includes(targetUserId);
      setSavedUsers((prev) => (wasSaved ? prev.filter((id) => id !== targetUserId) : [...prev, targetUserId]));
      toast.success(wasSaved ? "Removed from saved" : "Saved for later!");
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
      onConnect={handleConnect}
      onSave={handleSave}
    />
  );

  const isMentors = viewMode === "mentors";
  const secondFilterOptions = isMentors ? EXPERTISE_OPTIONS : PEER_GOAL_OPTIONS;

  // Real members first, then the hardcoded sample people (until there are more real members).
  const sampleResults = filterSampleProfiles(viewMode, searchTerm, filterSport, filterExpertise);
  const allResults = [...searchResults, ...sampleResults];
  const sampleSuggestions = isMentors ? SAMPLE_PROFILES.filter((p) => p.userType === "Alumni mentor").slice(0, 3) : [];
  const topSuggestions = suggestions.length > 0 ? suggestions.slice(0, 3) : sampleSuggestions;

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Recent activity */}
        {notifications.length > 0 && (
          <Card className="bg-gradient-to-r from-primary/20 to-peer/20 border-primary/40">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-primary" />
                <div className="flex-1">
                  <p className="text-sm text-foreground font-semibold">Recent Activity</p>
                  <div className="flex gap-4 mt-2 flex-wrap">
                    {notifications.slice(0, 3).map((notif) => (
                      <div key={notif.id} className="flex items-center gap-2 text-sm text-muted">
                        {notif.type === "connection" && <UserCheck className="w-4 h-4 text-success" />}
                        {notif.type === "message" && <MessageCircle className="w-4 h-4 text-primary" />}
                        {notif.type === "recommendation" && <Sparkles className="w-4 h-4 text-primary" />}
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
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2 flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-primary" />
            Connect
          </h1>
          <p className="text-lg text-muted">Build your professional network and find goal-oriented peers</p>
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

        {/* Top recommendations (mentors) */}
        {isMentors && topSuggestions.length > 0 && (
          <section className="space-y-4">
            <SectionHeader
              icon={<Sparkles className="w-6 h-6 text-primary" />}
              iconBg="bg-primary/15"
              title="Top Recommendations for You"
              subtitle="Based on your sport, major, goals, and experience level"
            />
            <div className="space-y-4">{topSuggestions.map((p) => renderProfile(p, true))}</div>
          </section>
        )}

        {/* Goal-oriented circles (peers) */}
        {!isMentors && circles.length > 0 && (
          <section className="space-y-4">
            <SectionHeader
              icon={<Target className="w-6 h-6 text-peer" />}
              iconBg="bg-peer/15"
              title="Goal-Oriented Circles"
              subtitle="Join circles to network with peers who share your goals"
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
            title={isMentors ? "Find the Right Mentor" : "Find Study Buddies & Career Partners"}
            subtitle={
              isMentors
                ? "Search and filter to find mentors who match your goals"
                : "Connect with peers in your major or with similar career goals"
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
                  <p className="text-muted text-lg">No results found</p>
                  <p className="text-muted text-sm mt-2">Try adjusting your search filters or check back later</p>
                </CardContent>
              </Card>
            ) : (
              allResults.map((p) => renderProfile(p))
            )}
          </div>
        </section>
      </div>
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
