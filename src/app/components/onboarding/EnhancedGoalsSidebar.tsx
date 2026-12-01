import { useState } from "react";
import { ChevronLeft, ChevronRight, Target, Users, Calendar, Bookmark, Bell, MessageSquare } from "lucide-react";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";

export function EnhancedGoalsSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("Exploration");

  const goalsByCategory = {
    Exploration: [
      { id: "explore-industries", label: "Explore Industries" },
      { id: "find-mentors", label: "Find Mentors" },
      { id: "discover-careers", label: "Discover Career Paths" },
    ],
    Preparation: [
      { id: "resume-review", label: "Resume Review" },
      { id: "interview-prep", label: "Interview Prep" },
      { id: "skill-translation", label: "Skill Translation" },
    ],
    Action: [
      { id: "apply-roles", label: "Apply for Roles" },
      { id: "network-alums", label: "Network with Alums" },
      { id: "build-community", label: "Build Community" },
    ],
    Mentorship: [
      { id: "give-back", label: "Give Back to Athletes" },
      { id: "share-expertise", label: "Share Industry Expertise" },
    ],
  };

  const toggleGoal = (goalId: string) => {
    setSelectedGoals(prev =>
      prev.includes(goalId) ? prev.filter(g => g !== goalId) : [...prev, goalId]
    );
  };

  const profileCompletion = 65;
  const savedJobs = 3;
  const savedMentors = 5;
  const newMessages = 2;

  return (
    <div
      className={`relative bg-card border-r border-border text-foreground transition-all duration-300 flex flex-col ${
        isCollapsed ? "w-16" : "w-72"
      }`}
    >
      <div className="flex-1 overflow-y-auto p-4">
        {!isCollapsed ? (
          <>
            {/* Profile Completion */}
            <div className="mb-6 pb-6 border-b border-border">
              <h3 className="text-foreground font-semibold text-sm mb-2">Profile Completion</h3>
              <Progress value={profileCompletion} className="h-2 mb-1" />
              <p className="text-xs text-muted">{profileCompletion}% Complete</p>
            </div>

            {/* Goal Status */}
            <div className="mb-6 pb-6 border-b border-border">
              <h3 className="text-foreground font-semibold text-sm mb-3">My Goals</h3>

              {/* Category Tabs */}
              <div className="flex flex-wrap gap-1 mb-3">
                {Object.keys(goalsByCategory).map((category) => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`text-xs px-2 py-1 rounded transition-colors ${
                      activeCategory === category
                        ? "bg-primary text-primary-foreground"
                        : "bg-card-raised text-muted hover:text-foreground"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              {/* Goals List */}
              <div className="space-y-1.5">
                {goalsByCategory[activeCategory as keyof typeof goalsByCategory].map((goal) => {
                  const isSelected = selectedGoals.includes(goal.id);
                  return (
                    <button
                      key={goal.id}
                      onClick={() => toggleGoal(goal.id)}
                      className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm transition-colors ${
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "bg-card-raised text-foreground hover:border-primary"
                      }`}
                    >
                      <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? "bg-primary-foreground" : "bg-muted"}`} />
                      <span className="text-xs">{goal.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Access */}
            <div className="mb-6 pb-6 border-b border-border">
              <h3 className="text-foreground font-semibold text-sm mb-3">Quick Access</h3>
              <div className="space-y-2">
                <button className="w-full flex items-center justify-between px-3 py-2 bg-card-raised hover:border-primary rounded-lg border border-transparent transition-colors">
                  <div className="flex items-center gap-2">
                    <Bookmark className="h-4 w-4 text-primary" />
                    <span className="text-sm text-foreground">Saved Jobs</span>
                  </div>
                  <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">{savedJobs}</span>
                </button>
                <button className="w-full flex items-center justify-between px-3 py-2 bg-card-raised hover:border-primary rounded-lg border border-transparent transition-colors">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    <span className="text-sm text-foreground">Saved Mentors</span>
                  </div>
                  <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full">{savedMentors}</span>
                </button>
              </div>
            </div>

            {/* Notifications */}
            <div className="mb-6 pb-6 border-b border-border">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-foreground font-semibold text-sm">Notifications</h3>
                {newMessages > 0 && (
                  <span className="text-xs bg-destructive text-destructive-foreground px-2 py-0.5 rounded-full">{newMessages}</span>
                )}
              </div>
              <div className="space-y-2">
                <div className="p-2 bg-card-raised rounded-lg">
                  <div className="flex items-start gap-2">
                    <MessageSquare className="h-3.5 w-3.5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-foreground">New message from Sarah J.</p>
                      <p className="text-xs text-muted">2m ago</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Community */}
            <div>
              <h3 className="text-foreground font-semibold text-sm mb-3">Community</h3>
              <div className="space-y-2 mb-3">
                <div className="p-2 bg-card-raised rounded-lg">
                  <div className="flex items-start gap-2 mb-1">
                    <Calendar className="h-3.5 w-3.5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-foreground font-medium">Career Fair</p>
                      <p className="text-xs text-muted">Tomorrow, 2 PM</p>
                    </div>
                  </div>
                </div>
                <div className="p-2 bg-card-raised rounded-lg">
                  <div className="flex items-start gap-2 mb-1">
                    <Calendar className="h-3.5 w-3.5 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-foreground font-medium">Networking Mixer</p>
                      <p className="text-xs text-muted">May 2, 6 PM</p>
                    </div>
                  </div>
                </div>
              </div>
              <Button size="sm" className="w-full text-xs">
                Quick Post
              </Button>
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <button className="w-full p-2 bg-card-raised rounded-lg" title="Profile Completion">
              <Target className="h-4 w-4 text-primary mx-auto" />
            </button>
            <button className="w-full p-2 bg-card-raised rounded-lg" title="Saved">
              <Bookmark className="h-4 w-4 text-primary mx-auto" />
            </button>
            <button className="w-full p-2 bg-card-raised rounded-lg relative" title="Notifications">
              <Bell className="h-4 w-4 text-primary mx-auto" />
              {newMessages > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full" />
              )}
            </button>
            <button className="w-full p-2 bg-card-raised rounded-lg" title="Community">
              <Calendar className="h-4 w-4 text-primary mx-auto" />
            </button>
          </div>
        )}
      </div>

      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-8 bg-card-raised border border-border rounded-full p-1 text-muted hover:text-foreground hover:border-primary transition-colors z-10"
      >
        {isCollapsed ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <ChevronLeft className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}
