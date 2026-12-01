import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Users, MessageSquare, TrendingUp, Heart, Target, Zap, Clock, CheckCircle2, Sparkles } from "lucide-react";
import { supabase } from "/utils/supabase/client";
import { apiRequest } from "/utils/api";
import { toast } from "sonner";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  userType: string;
  sport?: string;
  university?: string;
  major?: string;
  sector?: string;
  expertise?: string[];
  location?: string;
  bio?: string;
  whyConnect?: string;
  matchScore?: number;
}

export function HomePage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState<UserProfile[]>([]);
  const [connections, setConnections] = useState<UserProfile[]>([]);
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
    await loadData(session.access_token);
    setLoading(false);
  };

  const loadData = async (accessToken: string) => {
    try {
      // Load top 3 suggestions
      const suggestionsResponse = await apiRequest("/suggestions", { token: accessToken });

      if (suggestionsResponse.ok) {
        const data = await suggestionsResponse.json();
        setSuggestions(data.suggestions?.slice(0, 3) || []);
      }

      // Load connections
      const connectionsResponse = await apiRequest("/connections", { token: accessToken });

      if (connectionsResponse.ok) {
        const data = await connectionsResponse.json();
        setConnections(data.connections || []);
      }
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const handleConnect = async (targetUserId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const response = await apiRequest("/connect", { method: "POST", token: session.access_token, body: { targetUserId } });

      if (response.ok) {
        toast.success("Connection request sent!");
        // Reload data
        await loadData(session.access_token);
      }
    } catch (error) {
      console.error("Error connecting:", error);
      toast.error("Failed to connect. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted">Loading...</p>
      </div>
    );
  }

  const userName = user?.user_metadata?.name || "User";
  const weeklyConnectionGoal = 5;
  const connectionsThisWeek = connections.length; // This would ideally track weekly connections

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
            Welcome back, {userName}!
          </h1>
          <p className="text-lg text-foreground/80">
            Your journey starts with connection. Let's build meaningful relationships today.
          </p>
        </div>

        {/* Connection Progress Card */}
        <Card className="bg-gradient-to-br from-primary/20 to-primary/70/20 border-primary mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary rounded-lg">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-foreground text-xl">Weekly Connection Goal</CardTitle>
                  <CardDescription className="text-primary">
                    {connectionsThisWeek} / {weeklyConnectionGoal} connections made this week
                  </CardDescription>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-foreground">{Math.round((connectionsThisWeek / weeklyConnectionGoal) * 100)}%</div>
                <div className="text-sm text-primary">Complete</div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="w-full bg-card/50 rounded-full h-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-primary to-blue-400 h-full rounded-full transition-all duration-500"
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
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-yellow-900/30 rounded-lg">
                    <Sparkles className="w-5 h-5 text-yellow-400" />
                  </div>
                  <CardTitle className="text-foreground">3 People to Reach Out to Today</CardTitle>
                </div>
                <CardDescription className="text-muted">
                  Smart recommendations based on your profile and goals
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {suggestions.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 text-muted mx-auto mb-3" />
                    <p className="text-muted">No suggestions available yet</p>
                    <Link to="/connect">
                      <Button className="mt-4 bg-primary hover:bg-primary/90">
                        Explore Connect
                      </Button>
                    </Link>
                  </div>
                ) : (
                  suggestions.map((person) => (
                    <div
                      key={person.id}
                      className="flex flex-col sm:flex-row gap-4 p-4 border border-border rounded-lg hover:border-primary transition-colors bg-card-raised"
                    >
                      <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/70 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-xl font-bold">
                          {person.name.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-semibold text-lg text-foreground">{person.name}</h3>
                            <p className="text-sm text-muted">
                              {person.sport && `${person.sport} • `}
                              {person.university || person.sector}
                            </p>
                          </div>
                          {person.matchScore !== undefined && person.matchScore > 0 && (
                            <Badge variant="outline" className="border-yellow-600 text-yellow-400 bg-yellow-900/20">
                              <Sparkles className="w-3 h-3 mr-1" />
                              {person.matchScore} match
                            </Badge>
                          )}
                        </div>
                        {person.whyConnect && (
                          <p className="text-sm text-muted mb-3 italic">"{person.whyConnect}"</p>
                        )}
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            className="bg-primary hover:bg-primary/90"
                            onClick={() => handleConnect(person.id)}
                          >
                            <Zap className="w-4 h-4 mr-2" />
                            Connect Now
                          </Button>
                          <Link to="/connect">
                            <Button size="sm" variant="outline" className="border-border text-foreground/80 hover:bg-card-raised">
                              View Profile
                            </Button>
                          </Link>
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
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-orange-900/30 rounded-lg">
                    <Clock className="w-5 h-5 text-orange-400" />
                  </div>
                  <CardTitle className="text-foreground">Pending Responses</CardTitle>
                </div>
                <CardDescription className="text-muted">Connection requests waiting for your action</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-3" />
                  <p className="text-muted">You're all caught up!</p>
                  <p className="text-sm text-muted mt-1">No pending connection requests</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Connection Stats */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg text-foreground">Your Network</CardTitle>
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

            {/* Motivation */}
            <Card className="bg-gradient-to-br from-peer/10 to-primary/10 border-peer/30">
              <CardContent className="pt-6">
                <div className="text-center space-y-3">
                  <div className="w-12 h-12 bg-peer rounded-full flex items-center justify-center mx-auto">
                    <Heart className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-foreground font-semibold">Keep Building!</h3>
                  <p className="text-sm text-muted">
                    Every connection is a step forward in your journey. You're doing great!
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
