import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiRequest, getSession } from "/utils/api";
import type { CardDetails, UserProfile } from "../connect/types";
import type { MentorMatch } from "./matching";
import { isMentorProfile, profileToCard, suggestionsToMatches } from "./liveCards";
import type { PlayerCardData } from "./sampleCards";

export type LiveMatches =
  | { status: "loading" | "signedOut" | "noProfile" | "error" }
  | {
      status: "ready";
      /** The signed-in user is a mentor, so their matches are student-athletes. */
      isMentor: boolean;
      me: UserProfile;
      myCard: PlayerCardData;
      /** Saves the member's own card details to their profile. Returns true on success. */
      saveCard: (details: CardDetails) => Promise<boolean>;
      matches: MentorMatch[];
      connected: Set<string>;
      sending: Set<string>;
      connect: (userId: string, name: string) => Promise<void>;
    };

/** The signed-in user's own card and real matches from the backend. Signed-out visitors get "signedOut". */
export function useLiveMatches(): LiveMatches {
  const [state, setState] = useState<
    | { status: "loading" | "signedOut" | "noProfile" | "error" }
    | { status: "ready"; me: UserProfile; matches: MentorMatch[] }
  >({ status: "loading" });
  const [token, setToken] = useState<string | null>(null);
  const [connected, setConnected] = useState<Set<string>>(new Set());
  const [sending, setSending] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const session = await getSession();
        if (!session) return !cancelled && setState({ status: "signedOut" });
        const accessToken = session.access_token;
        setToken(accessToken);

        const profileRes = await apiRequest(`/profile/${session.user.id}`, { token: accessToken });
        if (profileRes.status === 404) return !cancelled && setState({ status: "noProfile" });
        if (!profileRes.ok) throw new Error(`profile ${profileRes.status}`);
        const me: UserProfile = (await profileRes.json()).profile;

        const [suggestionsRes, connectionsRes] = await Promise.all([
          apiRequest("/suggestions", { token: accessToken }),
          apiRequest("/connections", { token: accessToken }),
        ]);
        if (!suggestionsRes.ok) throw new Error(`suggestions ${suggestionsRes.status}`);
        const suggestions: UserProfile[] = (await suggestionsRes.json()).suggestions ?? [];
        const connections: UserProfile[] = connectionsRes.ok ? (await connectionsRes.json()).connections ?? [] : [];

        if (cancelled) return;
        setConnected(new Set(connections.map((u) => u.id)));
        setState({ status: "ready", me, matches: suggestionsToMatches(me, suggestions) });
      } catch (error) {
        console.error("Error loading player card matches:", error);
        if (!cancelled) setState({ status: "error" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const connect = async (userId: string, name: string) => {
    if (!token) return;
    setSending((prev) => new Set(prev).add(userId));
    try {
      const res = await apiRequest("/connect", { method: "POST", token, body: { targetUserId: userId } });
      if (!res.ok) throw new Error(`connect ${res.status}`);
      setConnected((prev) => new Set(prev).add(userId));
      toast.success(`Intro requested with ${name}`, { description: "You'll find them in your connections." });
    } catch (error) {
      console.error("Error connecting:", error);
      toast.error("Couldn't send that request. Please try again.");
    } finally {
      setSending((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    }
  };

  const saveCard = async (details: CardDetails) => {
    if (!token || state.status !== "ready") return false;
    // The backend replaces the whole profile on save, so send everything we have.
    const updated: UserProfile = { ...state.me, card: details };
    try {
      const res = await apiRequest("/profile", { method: "POST", token, body: updated });
      if (!res.ok) throw new Error(`profile ${res.status}`);
      setState({ ...state, me: updated });
      toast.success("Your card is updated");
      return true;
    } catch (error) {
      console.error("Error saving card:", error);
      toast.error("Couldn't save your card. Please try again.");
      return false;
    }
  };

  if (state.status !== "ready") return state;
  return {
    status: "ready",
    isMentor: isMentorProfile(state.me),
    me: state.me,
    myCard: profileToCard(state.me),
    saveCard,
    matches: state.matches,
    connected,
    sending,
    connect,
  };
}
