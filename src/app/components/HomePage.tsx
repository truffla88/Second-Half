import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Users, MessageSquare, TrendingUp, Zap } from "lucide-react";
import { Target } from "lucide-react";
import { supabase } from "/utils/supabase/client";
import { apiRequest } from "/utils/api";
import type { UserProfile } from "./connect/types";
import { sampleCandidatesFor } from "./connect/sampleProfiles";
import { rankMatches } from "./connect/scoreMatch";
import { ProfileDialog, RoleBadge } from "./connect/ProfileDialog";
import { ConnectDialog } from "./connect/ConnectDialog";

export function HomePage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState<UserProfile[]>([]);
  const [me, setMe] = useState<UserProfile | null>(null);
  const [requested, setRequested] = useState<string[]>([]);
  const [connections, setConnections] = useState<UserProfile[]>([]);
  const [mutualThisWeek, setMutualThisWeek] = useState(0);
  const [viewing, setViewing] = useState<UserProfile | null>(null);
  const [composeTo, setComposeTo] = useState<UserProfile | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      navigate("/login");
      return;
    }

    setUser(session.user);
    await loadData(session.access_token, session.user.id);
    setLoading(false);
  };

  const loadData = async (accessToken: string, userId: string) => {
    try {
      // Your own profile, used to score the sample mentors
      const profileResponse = await apiRequest(`/profile/${userId}`, { token: accessToken });
      if (profileResponse.ok) setMe((await profileResponse.json()).profile ?? null);

      // Suggestions from real members
      const suggestionsResponse = await apiRequest("/suggestions", { token: accessToken });

      if (suggestionsResponse.ok) {
        const data = await suggestionsResponse.json();
        setSuggestions(data.suggestions || []);
      }

      // Load connections
      const connectionsResponse = await apiRequest("/connections", { token: accessToken });

      if (connectionsResponse.ok) {
        const data = await connectionsResponse.json();
        setConnections(data.connections || []);
      }

      // Mutual connections made this week drive the goal bar
      const weeklyResponse = await apiRequest("/connections/weekly", { token: accessToken });
      if (weeklyResponse.ok) setMutualThisWeek((await weeklyResponse.json()).count ?? 0);
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  // Connect opens a message box with a suggested note. The request goes out together with the message.
  const startConnect = (targetUserId: string) => {
    const person = [...suggestions, ...sampleCandidatesFor(me)].find((p) => p.id === targetUserId);
    if (person) setComposeTo(person);
  };

  const handleSent = async (targetUserId: string) => {
    setRequested((prev) => [...prev, targetUserId]);
    const { data: { session } } = await supabase.auth.getSession();
    if (session) await loadData(session.access_token, session.user.id);
  };

  const isRequested = (id: string) => requested.includes(id) || connections.some((c) => c.id === id);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted">Loading...</p>
      </div>
    );
  }

  const userName = user?.user_metadata?.name || "User";
  // Real members and sample people are scored the same way against your saved profile.
  const reachOut = rankMatches(me, [...suggestions, ...sampleCandidatesFor(me)], 3);
  const weeklyConnectionGoal = 5;
  const connectionsThisWeek = mutualThisWeek;

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
            Welcome back, {userName.split(" ")[0]}!
          </h1>
          <p className="text-lg text-foreground/80">
            Here's where your network stands this week.
          </p>
        </div>

        {/* Connection Progress Card */}
        <Card className="bg-card border-border border-l-4 border-l-primary mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-foreground text-xl">Weekly goal</CardTitle>
                  <CardDescription className="text-muted">
                    {connectionsThisWeek} of {weeklyConnectionGoal} connections this week
                  </CardDescription>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-foreground">{Math.min(100, Math.round((connectionsThisWeek / weeklyConnectionGoal) * 100))}%</div>
                <div className="text-sm text-muted">of goal</div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="w-full bg-border h-2 overflow-hidden">
              <div 
                className="bg-primary h-full transition-all duration-500"
                style={{ width: `${Math.min((connectionsThisWeek / weeklyConnectionGoal) * 100, 100)}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* 3 People to Reach Out Today */}
            <Card className="bg-card border-border">
              <CardHeader>
                <div className="mb-2">
                  <CardTitle className="text-foreground">Reach out today</CardTitle>
                </div>
                <CardDescription className="text-muted">
                  People who match your sport, major, and goals
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {reachOut.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 text-muted mx-auto mb-3" />
                    <p className="text-muted">No strong matches yet. Add your sport, major, and a short bio to get better ones.</p>
                    <Link to="/connect">
                      <Button className="mt-4 bg-primary hover:bg-primary/90">
                        Explore Connect
                      </Button>
                    </Link>
                  </div>
                ) : (
                  reachOut.map((person) => (
                    <div
                      key={person.id}
                      className="flex flex-col sm:flex-row gap-4 p-4 border border-border hover:border-primary transition-colors bg-card-raised"
                    >
                      <div className="w-16 h-16 bg-primary flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {person.photo ? (
                          <img src={person.photo} alt={person.name} className="h-full w-full object-cover object-center" />
                        ) : (
                          <span className="text-white text-xl font-bold">
                            {person.name.charAt(0)}
                          </span>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-semibold text-lg text-foreground">{person.name}</h3>
                            <RoleBadge profile={person} />
                            <p className="text-sm text-muted">
                              {person.company && `${person.company} • `}
                              {person.sport && `${person.sport} • `}
                              {person.university || person.sector}
                            </p>
                          </div>
                          {person.matchScore !== undefined && person.matchScore > 0 && (
                            <span className="text-sm font-semibold text-primary">
                              {person.matchScore}% match
                            </span>
                          )}
                        </div>
                        {!!person.reasons?.length ? (
                          <p className="text-sm text-foreground mb-3">
                            <span className="font-semibold text-primary">Recommended because </span>
                            {person.reasons.join(", ")}.
                          </p>
                        ) : (
                          person.whyConnect && (
                            <p className="text-sm text-muted mb-3 italic">"{person.whyConnect}"</p>
                          )
                        )}
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            className="bg-primary hover:bg-primary/90"
                            disabled={isRequested(person.id)}
                            onClick={() => startConnect(person.id)}
                          >
                            {isRequested(person.id) ? "Requested" : "Connect"}
                          </Button>
                          <Button size="sm" variant="outline" className="border-border text-foreground/80 hover:bg-card-raised" onClick={() => setViewing(person)}>
                            View Profile
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Pending Responses */}
            <Card className="bg-card border-border">
              <CardHeader>
                <div className="mb-2">
                  <CardTitle className="text-foreground">Pending requests</CardTitle>
                </div>
                <CardDescription className="text-muted">Requests waiting for your reply</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <p className="text-foreground">Nothing waiting on you.</p>
                  <p className="text-sm text-muted mt-1">New requests will show up here.</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Connection Stats */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg text-foreground">Your network</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-card-raised rounded-lg">
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-primary" />
                    <span className="text-foreground/80">Total Connections</span>
                  </div>
                  <span className="text-2xl font-bold text-foreground">{connections.length}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-card-raised rounded-lg">
                  <div className="flex items-center gap-3">
                    <Zap className="w-5 h-5 text-yellow-400" />
                    <span className="text-foreground/80">This Week</span>
                  </div>
                  <span className="text-2xl font-bold text-foreground">{connectionsThisWeek}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-card-raised rounded-lg">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-5 h-5 text-success" />
                    <span className="text-foreground/80">Active Chats</span>
                  </div>
                  <span className="text-2xl font-bold text-foreground">0</span>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg text-foreground">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link to="/connect">
                  <Button className="w-full justify-start bg-primary hover:bg-primary/90 text-white">
                    <Users className="mr-2 h-4 w-4" />
                    Find New Connections
                  </Button>
                </Link>
                <Link to="/inbox">
                  <Button className="w-full justify-start bg-card-raised hover:bg-card-raised text-foreground/80 border-0" variant="outline">
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Send a Message
                  </Button>
                </Link>
                <Link to="/events">
                  <Button className="w-full justify-start bg-card-raised hover:bg-card-raised text-foreground/80 border-0" variant="outline">
                    <TrendingUp className="mr-2 h-4 w-4" />
                    Browse Events
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      {viewing && (
        <ProfileDialog
          profile={viewing}
          open
          onOpenChange={(open) => !open && setViewing(null)}
          isConnected={isRequested(viewing.id)}
          onConnect={(id) => {
            setViewing(null);
            startConnect(id);
          }}
        />
      )}
      <ConnectDialog me={me} target={composeTo} onClose={() => setComposeTo(null)} onSent={handleSent} />
    </div>
  );
}
