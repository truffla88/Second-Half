import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Users, Calendar, MessageSquare, TrendingUp, Heart, Target } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { supabase } from "/utils/supabase/client";

export function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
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
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted">Loading...</p>
      </div>
    );
  }

  const isStudent = user?.user_metadata?.role === "student";
  const userName = user?.user_metadata?.name || "User";

  // Mock mentors data
  const mentors = [
    {
      id: 1,
      name: "Sarah Johnson",
      sport: "Track & Field",
      university: "Stanford University",
      expertise: ["Mental Health", "Career Planning"],
      image: "https://images.unsplash.com/photo-1758875568756-37a9c5c1a4f2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtZW50b3IlMjBjb2FjaGluZyUyMHNlc3Npb258ZW58MXx8fHwxNzc3MDU1NjY5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
    {
      id: 2,
      name: "Marcus Williams",
      sport: "Basketball",
      university: "Duke University",
      expertise: ["Life Transitions", "Career Development"],
      image: "https://images.unsplash.com/photo-1758875568756-37a9c5c1a4f2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtZW50b3IlMjBjb2FjaGluZyUyMHNlc3Npb258ZW58MXx8fHwxNzc3MDU1NjY5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
    {
      id: 3,
      name: "Emily Chen",
      sport: "Soccer",
      university: "UCLA",
      expertise: ["Academic Balance", "Mental Health"],
      image: "https://images.unsplash.com/photo-1758875568756-37a9c5c1a4f2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtZW50b3IlMjBjb2FjaGluZyUyMHNlc3Npb258ZW58MXx8fHwxNzc3MDU1NjY5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    },
  ];

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
            Welcome back, {userName}!
          </h1>
          <p className="text-lg text-foreground/80">
            {isStudent
              ? "Continue your mentorship journey and grow with guidance from experienced athletes."
              : "Help student-athletes navigate their journey with your experience and insights."}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-foreground/80">
                {isStudent ? "Mentors Connected" : "Mentees"}
              </CardTitle>
              <Users className="h-4 w-4 text-muted" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">3</div>
              <p className="text-xs text-muted mt-1">Active connections</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-foreground/80">
                Upcoming Sessions
              </CardTitle>
              <Calendar className="h-4 w-4 text-muted" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">2</div>
              <p className="text-xs text-muted mt-1">This week</p>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-foreground/80">
                Messages
              </CardTitle>
              <MessageSquare className="h-4 w-4 text-muted" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">5</div>
              <p className="text-xs text-muted mt-1">Unread messages</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Available Mentors / Mentees */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground">
                  {isStudent ? "Available Mentors" : "Your Mentees"}
                </CardTitle>
                <CardDescription className="text-muted">
                  {isStudent
                    ? "Connect with mentors who can guide you on your journey"
                    : "Student-athletes you're currently mentoring"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {mentors.map((mentor) => (
                  <div
                    key={mentor.id}
                    className="flex flex-col sm:flex-row gap-4 p-4 border border-border rounded-lg hover:border-primary transition-colors bg-card-raised"
                  >
                    <ImageWithFallback
                      src={mentor.image}
                      alt={mentor.name}
                      className="w-full sm:w-20 h-20 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg text-foreground">{mentor.name}</h3>
                      <p className="text-sm text-muted">
                        {mentor.sport} • {mentor.university}
                      </p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {mentor.expertise.map((skill) => (
                          <Badge key={skill} variant="secondary" className="text-xs bg-primary/20 text-primary">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex sm:flex-col gap-2">
                      <Button size="sm" className="flex-1 sm:flex-none bg-primary hover:bg-primary/90">
                        {isStudent ? "Connect" : "Message"}
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 sm:flex-none border-border text-foreground/80 hover:bg-card-raised">
                        View Profile
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Upcoming Sessions */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground">Upcoming Sessions</CardTitle>
                <CardDescription className="text-muted">Your scheduled mentorship sessions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-4 p-4 border border-border rounded-lg bg-card-raised">
                  <div className="bg-primary/20 rounded-lg p-3 text-center min-w-[60px]">
                    <div className="text-2xl font-bold text-primary">24</div>
                    <div className="text-xs text-primary">APR</div>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-foreground">Career Planning Session</h4>
                    <p className="text-sm text-muted">with Sarah Johnson</p>
                    <p className="text-sm text-muted mt-1">Today, 2:00 PM - 3:00 PM</p>
                  </div>
                  <Button size="sm" className="bg-primary hover:bg-primary/90">Join</Button>
                </div>

                <div className="flex items-start gap-4 p-4 border border-border rounded-lg bg-card-raised">
                  <div className="bg-primary/20 rounded-lg p-3 text-center min-w-[60px]">
                    <div className="text-2xl font-bold text-primary">26</div>
                    <div className="text-xs text-primary">APR</div>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-foreground">Mental Health Check-in</h4>
                    <p className="text-sm text-muted">with Emily Chen</p>
                    <p className="text-sm text-muted mt-1">Saturday, 10:00 AM - 11:00 AM</p>
                  </div>
                  <Button size="sm" variant="outline" className="border-border text-foreground/80 hover:bg-card-raised">View</Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Resources */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg text-foreground">Resources</CardTitle>
                <CardDescription className="text-muted">Helpful resources for student-athletes</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <a href="#" className="flex items-center gap-3 p-3 rounded-lg hover:bg-card-raised transition-colors">
                  <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                    <Heart className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-foreground">Mental Health Guide</p>
                    <p className="text-xs text-muted">Managing stress & anxiety</p>
                  </div>
                </a>

                <a href="#" className="flex items-center gap-3 p-3 rounded-lg hover:bg-card-raised transition-colors">
                  <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-foreground">Career Resources</p>
                    <p className="text-xs text-muted">Resume & interview tips</p>
                  </div>
                </a>

                <a href="#" className="flex items-center gap-3 p-3 rounded-lg hover:bg-card-raised transition-colors">
                  <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                    <Target className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm text-foreground">Transition Planning</p>
                    <p className="text-xs text-muted">Life after sports</p>
                  </div>
                </a>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg text-foreground">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full justify-start bg-card-raised hover:bg-card-raised text-foreground/80 border-0" variant="outline">
                  <Calendar className="mr-2 h-4 w-4" />
                  Schedule a Session
                </Button>
                <Button className="w-full justify-start bg-card-raised hover:bg-card-raised text-foreground/80 border-0" variant="outline">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Send a Message
                </Button>
                <Button className="w-full justify-start bg-card-raised hover:bg-card-raised text-foreground/80 border-0" variant="outline">
                  <Users className="mr-2 h-4 w-4" />
                  {isStudent ? "Find Mentors" : "Find Mentees"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
