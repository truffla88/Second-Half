import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { MessageSquare, Search, Send, MoreVertical } from "lucide-react";
import { Input } from "./ui/input";

export function Inbox() {
  // Mock conversations
  const conversations = [
    {
      id: 1,
      name: "Sarah Johnson",
      role: "Faculty/Staff",
      lastMessage: "Great talking with you! Let's schedule a follow-up next week.",
      timestamp: "2 hours ago",
      unread: 1,
      status: "First Connection",
    },
    {
      id: 2,
      name: "Marcus Williams",
      role: "Alumnus/a",
      lastMessage: "I'd be happy to review your resume. Send it over when you're ready.",
      timestamp: "Yesterday",
      unread: 0,
      status: "Ongoing Mentorship",
    },
    {
      id: 3,
      name: "Emily Chen",
      role: "Sector Ambassador",
      lastMessage: "Thanks for connecting! What area of tech are you interested in?",
      timestamp: "2 days ago",
      unread: 2,
      status: "Follow-up",
    },
  ];

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2 flex items-center gap-3">
            <MessageSquare className="w-8 h-8 text-primary" />
            Messages
          </h1>
          <p className="text-lg text-muted">
            Track your relationships and build meaningful connections
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Conversations List */}
          <div className="lg:col-span-1">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground text-lg">Conversations</CardTitle>
                <div className="relative mt-4">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />
                  <Input
                    placeholder="Search messages..."
                    className="pl-10 bg-card-raised border-border text-foreground placeholder:text-muted"
                  />
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-1">
                  {conversations.map((conversation) => (
                    <div
                      key={conversation.id}
                      className="p-4 hover:bg-card-raised cursor-pointer transition-colors border-l-4 border-l-transparent hover:border-l-blue-600"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/70 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-white text-sm font-bold">
                              {conversation.name.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground text-sm">
                              {conversation.name}
                            </h3>
                            <p className="text-xs text-muted">{conversation.role}</p>
                          </div>
                        </div>
                        {conversation.unread > 0 && (
                          <Badge className="bg-primary text-white text-xs">
                            {conversation.unread}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted truncate mb-1">
                        {conversation.lastMessage}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted">{conversation.timestamp}</span>
                        <Badge variant="outline" className="border-border text-muted text-xs">
                          {conversation.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Message View */}
          <div className="lg:col-span-2">
            <Card className="bg-card border-border h-[600px] flex flex-col">
              <CardHeader className="border-b border-border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/70 rounded-full flex items-center justify-center">
                      <span className="text-white text-lg font-bold">S</span>
                    </div>
                    <div>
                      <h2 className="text-foreground font-semibold">Sarah Johnson</h2>
                      <p className="text-sm text-muted">Faculty/Staff</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="w-4 h-4 text-muted" />
                  </Button>
                </div>
              </CardHeader>

              {/* Messages */}
              <CardContent className="flex-1 overflow-y-auto p-6 space-y-4">
                <div className="text-center">
                  <Badge variant="outline" className="border-border text-muted mb-4">
                    First Connection - 3 days ago
                  </Badge>
                </div>

                {/* Received Message */}
                <div className="flex gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary/70 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-bold">S</span>
                  </div>
                  <div className="flex-1">
                    <div className="bg-card-raised rounded-lg p-3 max-w-md">
                      <p className="text-foreground text-sm">
                        Hi! Thanks for connecting. I saw you're interested in sports psychology. 
                        I'd love to chat about your goals!
                      </p>
                    </div>
                    <span className="text-xs text-muted mt-1 inline-block">2:34 PM</span>
                  </div>
                </div>

                {/* Sent Message */}
                <div className="flex gap-3 justify-end">
                  <div className="flex-1">
                    <div className="bg-primary rounded-lg p-3 max-w-md ml-auto">
                      <p className="text-foreground text-sm">
                        That would be amazing! I'm really trying to understand how to manage 
                        performance anxiety during competitions.
                      </p>
                    </div>
                    <span className="text-xs text-muted mt-1 inline-block float-right">2:45 PM</span>
                  </div>
                </div>

                {/* Received Message */}
                <div className="flex gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary/70 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-bold">S</span>
                  </div>
                  <div className="flex-1">
                    <div className="bg-card-raised rounded-lg p-3 max-w-md">
                      <p className="text-foreground text-sm">
                        Great talking with you! Let's schedule a follow-up next week.
                      </p>
                    </div>
                    <span className="text-xs text-muted mt-1 inline-block">3:12 PM</span>
                  </div>
                </div>
              </CardContent>

              {/* Message Input */}
              <div className="border-t border-border p-4">
                <div className="flex gap-3">
                  <Input
                    placeholder="Type your message..."
                    className="bg-card-raised border-border text-foreground placeholder:text-muted"
                  />
                  <Button className="bg-primary hover:bg-primary/90">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
