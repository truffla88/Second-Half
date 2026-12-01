import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Calendar, MapPin, Users, Clock, Video, Sparkles } from "lucide-react";
import { Link } from "react-router";

export function Events() {
  // Mock event data
  const events = [
    {
      id: 1,
      title: "Mental Health & Performance Workshop",
      date: "May 5, 2026",
      time: "2:00 PM - 4:00 PM EST",
      location: "Virtual",
      attendees: 24,
      matchingAttendees: 3,
      type: "Workshop",
      description: "Learn strategies to manage stress and optimize performance from sports psychologists.",
      host: "Dr. Sarah Johnson",
    },
    {
      id: 2,
      title: "Career Transition Panel",
      date: "May 12, 2026",
      time: "6:00 PM - 7:30 PM EST",
      location: "Virtual",
      attendees: 45,
      matchingAttendees: 7,
      type: "Panel Discussion",
      description: "Former athletes share their journeys from sports to successful careers in tech, finance, and healthcare.",
      host: "Second Half Alumni Network",
    },
    {
      id: 3,
      title: "Networking Mixer: West Coast Athletes",
      date: "May 18, 2026",
      time: "7:00 PM - 9:00 PM PST",
      location: "Los Angeles, CA",
      attendees: 32,
      matchingAttendees: 5,
      type: "Networking",
      description: "Connect with current and former student-athletes in the LA area over food and drinks.",
      host: "Second Half LA Chapter",
    },
  ];

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2 flex items-center gap-3">
            <Calendar className="w-8 h-8 text-primary" />
            Events
          </h1>
          <p className="text-lg text-muted">
            Live connection moments - meet people who match your goals
          </p>
        </div>

        {/* Events List */}
        <div className="space-y-6">
          {events.map((event) => (
            <Card key={event.id} className="bg-card border-border hover:border-primary transition-colors">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Date Badge */}
                  <div className="flex-shrink-0">
                    <div className="bg-primary/20 rounded-lg p-4 text-center min-w-[100px]">
                      <div className="text-3xl font-bold text-primary">
                        {event.date.split(" ")[1].replace(",", "")}
                      </div>
                      <div className="text-sm text-primary uppercase">
                        {event.date.split(" ")[0]}
                      </div>
                    </div>
                  </div>

                  {/* Event Details */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-2xl font-bold text-foreground mb-2">{event.title}</h3>
                        <Badge variant="secondary" className="bg-peer/20 text-peer mb-3">
                          {event.type}
                        </Badge>
                      </div>
                    </div>

                    <p className="text-muted mb-4">{event.description}</p>

                    {/* Event Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                      <div className="flex items-center gap-2 text-foreground/80">
                        <Clock className="w-4 h-4 text-primary" />
                        <span className="text-sm">{event.time}</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground/80">
                        {event.location === "Virtual" ? (
                          <Video className="w-4 h-4 text-primary" />
                        ) : (
                          <MapPin className="w-4 h-4 text-primary" />
                        )}
                        <span className="text-sm">{event.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-foreground/80">
                        <Users className="w-4 h-4 text-primary" />
                        <span className="text-sm">{event.attendees} attending</span>
                      </div>
                    </div>

                    {/* Matching Attendees */}
                    {event.matchingAttendees > 0 && (
                      <div className="bg-yellow-900/20 border border-yellow-700/30 rounded-lg p-4 mb-4">
                        <div className="flex items-start gap-3">
                          <Sparkles className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-yellow-200 font-medium mb-1">
                              {event.matchingAttendees} people going match your profile
                            </p>
                            <p className="text-sm text-yellow-300">
                              Connect with them before the event to make the most of your networking
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Host Info */}
                    <div className="text-sm text-muted mb-4">
                      Hosted by <span className="text-primary font-medium">{event.host}</span>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 flex-wrap">
                      <Button className="bg-primary hover:bg-primary/90">
                        Register
                      </Button>
                      {event.matchingAttendees > 0 && (
                        <Link to="/connect">
                          <Button variant="outline" className="border-yellow-700 text-yellow-400 hover:bg-yellow-900/20">
                            <Users className="w-4 h-4 mr-2" />
                            View Attendees ({event.matchingAttendees} matches)
                          </Button>
                        </Link>
                      )}
                      <Button variant="outline" className="border-border text-foreground/80 hover:bg-card-raised">
                        Share Event
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA for Creating Events */}
        <Card className="bg-gradient-to-br from-peer/10 to-primary/10 border-peer/30 mt-8">
          <CardHeader>
            <CardTitle className="text-foreground">Want to host an event?</CardTitle>
            <CardDescription className="text-foreground/80">
              Create networking opportunities for the Second Half community
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="bg-peer hover:bg-peer/90">
              Create Event
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
