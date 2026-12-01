import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Search, Trophy, GraduationCap } from "lucide-react";

export function Coaches() {
  const coaches = [
    {
      id: 1,
      name: "Coach Michael Anderson",
      sport: "Basketball",
      university: "Duke University",
      experience: "15 years",
      specialties: ["Performance", "Leadership", "Team Building"],
    },
    {
      id: 2,
      name: "Coach Jennifer Martinez",
      sport: "Track & Field",
      university: "Stanford University",
      experience: "12 years",
      specialties: ["Mental Toughness", "Goal Setting", "Recovery"],
    },
    {
      id: 3,
      name: "Coach David Thompson",
      sport: "Soccer",
      university: "UCLA",
      experience: "18 years",
      specialties: ["Strategy", "Nutrition", "Injury Prevention"],
    },
  ];

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
            Connect with Coaches
          </h1>
          <p className="text-lg text-muted">
            Find experienced coaches who can help you excel
          </p>
        </div>

        {/* Search */}
        <Card className="bg-card border-border mb-8">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />
              <Input
                placeholder="Search coaches by sport, university, or specialty..."
                className="pl-10 bg-card-raised border-border text-foreground placeholder:text-muted"
              />
            </div>
          </CardContent>
        </Card>

        {/* Coaches Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {coaches.map((coach) => (
            <Card key={coach.id} className="bg-card border-border hover:border-primary transition-colors">
              <CardHeader>
                <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/70 rounded-full flex items-center justify-center mb-3">
                  <Trophy className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-foreground">{coach.name}</CardTitle>
                <CardDescription className="text-muted">
                  {coach.experience} of coaching experience
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-2 text-foreground/80">
                    <Trophy className="w-4 h-4 text-primary" />
                    <span className="text-sm">{coach.sport}</span>
                  </div>
                  <div className="flex items-center gap-2 text-foreground/80">
                    <GraduationCap className="w-4 h-4 text-primary" />
                    <span className="text-sm">{coach.university}</span>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-sm text-muted mb-2">Specialties:</p>
                  <div className="flex flex-wrap gap-2">
                    {coach.specialties.map((specialty) => (
                      <Badge key={specialty} variant="outline" className="border-border text-foreground/80">
                        {specialty}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button size="sm" className="flex-1 bg-primary hover:bg-primary/90">
                    Connect
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1 border-border text-foreground/80 hover:bg-card-raised">
                    View Profile
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
