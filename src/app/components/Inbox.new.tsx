import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { MessageSquare, Search, Send } from "lucide-react";
import { toast } from "sonner";
import { apiRequest, getSession } from "/utils/api";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { RoleBadge } from "./connect/ProfileDialog";
import type { UserProfile } from "./connect/types";

interface Message {
  id: string;
  from: string;
  to: string;
  text: string;
  at: string;
}

interface Conversation {
  peer: UserProfile;
  messages: Message[];
  unread: number;
}

const POLL_MS = 15000;

const lastMessage = (c: Conversation) => c.messages[c.messages.length - 1];

function timeLabel(iso: string) {
  const date = new Date(iso);
  const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const sameDay = date.toDateString() === new Date().toDateString();
  return sameDay
    ? date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    : date.toLocaleDateString([], { month: "short", day: "numeric" });
}

function Avatar({ person, className }: { person: UserProfile; className: string }) {
  return (
    <div className={`flex shrink-0 items-center justify-center overflow-hidden bg-primary ${className}`}>
      {person.photo ? (
        <img src={person.photo} alt="" className="h-full w-full object-cover object-top" />
      ) : (
        <span className="font-bold text-white">{person.name.charAt(0)}</span>
      )}
    </div>
  );
}

export function Inbox() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [myId, setMyId] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const session = await getSession();
      if (!session) return;
      setMyId(session.user.id);
      const res = await apiRequest("/messages", { token: session.access_token });
      if (res.ok) setConversations((await res.json()).conversations ?? []);
    } catch (error) {
      console.error("Error loading messages:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load now, then check for new messages every so often.
  useEffect(() => {
    load();
    const timer = setInterval(load, POLL_MS);
    return () => clearInterval(timer);
  }, [load]);

  const active = conversations.find((c) => c.peer.id === activeId) ?? conversations[0];
  const activePeerId = active?.peer.id;
  const activeUnread = active?.unread ?? 0;
  const activeCount = active?.messages.length ?? 0;

  // Opening a conversation marks it read.
  useEffect(() => {
    if (!activePeerId || activeUnread === 0) return;
    (async () => {
      const session = await getSession();
      if (!session) return;
      setConversations((prev) => prev.map((c) => (c.peer.id === activePeerId ? { ...c, unread: 0 } : c)));
      await apiRequest("/messages/read", { method: "POST", token: session.access_token, body: { withUserId: activePeerId } });
    })();
  }, [activePeerId, activeUnread]);

  // Keep the newest message in view.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [activePeerId, activeCount]);

  const send = async () => {
    const text = draft.trim();
    if (!active || !text || sending) return;
    setSending(true);
    try {
      const session = await getSession();
      if (!session) return;
      const res = await apiRequest("/messages", {
        method: "POST",
        token: session.access_token,
        body: { toUserId: active.peer.id, text },
      });
      if (!res.ok) throw new Error(`messages ${res.status}`);
      setDraft("");
      await load();
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Couldn't send that. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const q = query.trim().toLowerCase();
  const shown = conversations.filter(
    (c) => !q || `${c.peer.name} ${lastMessage(c)?.text ?? ""}`.toLowerCase().includes(q),
  );

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2 flex items-center gap-3">
            <MessageSquare className="w-8 h-8 text-primary" />
            Messages
          </h1>
          <p className="text-lg text-muted">Your conversations with mentors and fellow student-athletes.</p>
        </div>

        {!loading && conversations.length === 0 ? (
          <Card className="bg-card border-border">
            <CardContent className="py-16 text-center">
              <MessageSquare className="w-12 h-12 text-muted mx-auto mb-4" />
              <p className="text-foreground text-lg">No messages yet</p>
              <p className="text-muted text-sm mt-1">Connect with someone and your conversation will show up here.</p>
              <Link to="/connect">
                <Button className="mt-5">Find people to connect with</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Conversations */}
            <div className="lg:col-span-1">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-foreground text-lg">Conversations</CardTitle>
                  <div className="relative mt-4">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />
                    <Input
                      placeholder="Search messages..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      className="pl-10 bg-card-raised border-border text-foreground placeholder:text-muted"
                    />
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {shown.map((c) => {
                    const last = lastMessage(c);
                    const isActive = c.peer.id === active?.peer.id;
                    return (
                      <button
                        key={c.peer.id}
                        type="button"
                        onClick={() => setActiveId(c.peer.id)}
                        className={`w-full border-l-4 p-4 text-left transition-colors hover:bg-card-raised ${
                          isActive ? "border-l-primary bg-card-raised" : "border-l-transparent"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-3">
                            <Avatar person={c.peer} className="h-10 w-10 text-sm" />
                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-semibold text-foreground">{c.peer.name}</h3>
                              <RoleBadge profile={c.peer} />
                            </div>
                          </div>
                          {c.unread > 0 && <Badge className="bg-primary text-white text-xs">{c.unread}</Badge>}
                        </div>
                        {last && (
                          <>
                            <p className="mt-2 truncate text-sm text-muted">
                              {last.from === myId ? "You: " : ""}
                              {last.text}
                            </p>
                            <span className="text-xs text-muted">{timeLabel(last.at)}</span>
                          </>
                        )}
                      </button>
                    );
                  })}
                  {shown.length === 0 && <p className="p-4 text-sm text-muted">No conversations match that search.</p>}
                </CardContent>
              </Card>
            </div>

            {/* Open conversation */}
            <div className="lg:col-span-2">
              {active && (
                <Card className="bg-card border-border h-[600px] flex flex-col">
                  <CardHeader className="border-b border-border">
                    <div className="flex items-center gap-3">
                      <Avatar person={active.peer} className="h-12 w-12 text-lg" />
                      <div>
                        <h2 className="font-semibold text-foreground">{active.peer.name}</h2>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2">
                          <RoleBadge profile={active.peer} />
                          {active.peer.company && <span className="text-sm text-muted">{active.peer.company}</span>}
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent ref={listRef} className="flex-1 space-y-4 overflow-y-auto p-6">
                    {active.messages.map((m) => {
                      const mine = m.from === myId;
                      return (
                        <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                          <div className="max-w-md">
                            <div
                              className={`whitespace-pre-wrap rounded-lg p-3 text-sm ${
                                mine ? "bg-primary text-primary-foreground" : "bg-card-raised text-foreground"
                              }`}
                            >
                              {m.text}
                            </div>
                            <span className={`mt-1 inline-block text-xs text-muted ${mine ? "float-right" : ""}`}>
                              {timeLabel(m.at)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>

                  <form
                    className="border-t border-border p-4"
                    onSubmit={(e) => {
                      e.preventDefault();
                      send();
                    }}
                  >
                    <div className="flex gap-3">
                      <Input
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        maxLength={1000}
                        placeholder="Type your message..."
                        className="bg-card-raised border-border text-foreground placeholder:text-muted"
                      />
                      <Button type="submit" disabled={sending || !draft.trim()} aria-label="Send">
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </form>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
