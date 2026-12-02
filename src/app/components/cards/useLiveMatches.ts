import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiRequest, getSession } from "/utils/api";
import type { CardDetails, UserProfile } from "../connect/types";
import type { MentorMatch } from "./matching";
import { isMentorProfile, profileToCard, suggestionsToMatches } from "./liveCards";
import type { PlayerCardData } from "./sampleCards";
import { sampleCandidatesFor } from "../connect/sampleProfiles";

export type LiveMatches =
  | { status: "loading" | "signedOut" | "noProfile" | "error" }
  | {
      status: "ready";
      /** The signed-in user is a mentor, so their matches are student-athletes. */
      isMentor: boolean;
      me: UserProfile;
      myCard: PlayerCardData;
      /** Saves card details and any changed profile fields (photo, sport, major...) to the member's profile. Returns true on success. */
      saveCard: (details: CardDetails, profileUpdates?: Partial<UserProfile>) => Promise<boolean>;
      matches: MentorMatch[];
      /** Real members and sample people your matches are scored from. */
      candidates: UserProfile[];
      connected: Set<string>;
      /** Call after an intro message was sent so the match shows "Intro requested". */
      markConnected: (userId: string) => void;
    };

/** The signed-in user's own card and real matches from the backend. Signed-out visitors get "signedOut". */
export function useLiveMatches(): LiveMatches {
  const [state, setState] = useState<
    | { status: "loading" | "signedOut" | "noProfile" | "error" }
    | { status: "ready"; me: UserProfile; candidates: UserProfile[] }
  >({ status: "loading" });
  const [token, setToken] = useState<string | null>(null);
  const [connected, setConnected] = useState<Set<string>>(new Set());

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
        // Real members from Supabase plus the sample people, all scored against your saved profile.
        setState({ status: "ready", me, candidates: [...suggestions, ...sampleCandidatesFor(me)] });
      } catch (error) {
        console.error("Error loading player card matches:", error);
        if (!cancelled) setState({ status: "error" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const markConnected = (userId: string) => setConnected((prev) => new Set(prev).add(userId));

  const saveCard = async (details: CardDetails, profileUpdates: Partial<UserProfile> = {}) => {
    if (!token || state.status !== "ready") return false;
    // The backend replaces the whole profile on save, so send everything we have.
    const updated: UserProfile = { ...state.me, ...profileUpdates, card: details };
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
    matches: suggestionsToMatches(state.me, state.candidates),
    candidates: state.candidates,
    connected,
    markConnected,
  };
}
