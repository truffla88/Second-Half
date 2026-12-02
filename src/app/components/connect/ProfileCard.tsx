import { useState } from "react";
import { Check, Heart } from "lucide-react";
import { Button } from "../ui/button";
import { ProfileDialog, RoleBadge } from "./ProfileDialog";
import { isMentorProfile } from "../cards/liveCards";
import type { UserProfile, ViewMode } from "./types";

const MAX_EXPERTISE_SHOWN = 3;

interface ProfileCardProps {
  profile: UserProfile;
  variant: ViewMode;
  isConnected: boolean;
  isSaved: boolean;
  showMatchScore?: boolean;
  onConnect: (id: string) => void;
  onSave: (id: string) => void;
}

/** Compact profile row for the Connect page: photo bar on the left, details on the right. */
export function ProfileCard({
  profile, variant, isConnected, isSaved, showMatchScore = false, onConnect, onSave,
}: ProfileCardProps) {
  const [viewing, setViewing] = useState(false);
  const isMentor = variant === "mentors";
  const meta = (isMentor
    ? [profile.company && `Works at ${profile.company}`, profile.sector, profile.sport, profile.university]
    : [profile.major, profile.sport, profile.university]
  ).filter(Boolean);
  const quote = isMentor ? profile.whyConnect : profile.workingOn;
  const expertise = profile.expertise ?? [];

  return (
    <article className="flex overflow-hidden border border-border bg-card transition-colors hover:border-primary">
      {/* Photo bar */}
      <div className="relative flex w-36 shrink-0 items-center justify-end self-stretch bg-card-raised py-3 pl-6 pr-5 sm:w-44 sm:pl-10">
        <div className="aspect-square w-24 shrink-0 overflow-hidden bg-card sm:w-28">
          {profile.photo ? (
            <img src={profile.photo} alt={profile.name} className="h-full w-full object-cover object-center" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-4xl font-bold text-muted">
              {profile.name.charAt(0)}
            </span>
          )}
        </div>
        <span className={`absolute inset-y-0 right-0 w-1 ${isMentorProfile(profile) ? "bg-amber-400" : "bg-sky-300"}`} />
      </div>

      <div className="min-w-0 flex-1 px-4 py-3">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h3 className="text-base font-semibold text-foreground">{profile.name}</h3>
          <RoleBadge profile={profile} />
          {showMatchScore && !!profile.matchScore && (
            <span className="ml-auto text-sm font-semibold text-primary">{profile.matchScore}% match</span>
          )}
        </div>
        {meta.length > 0 && <p className="mt-0.5 text-sm text-muted">{meta.join(" · ")}</p>}
        {showMatchScore && !!profile.reasons?.length && (
          <p className="mt-1.5 text-sm text-foreground">
            <span className="font-semibold text-primary">Recommended because </span>
            {profile.reasons.join(", ")}.
          </p>
        )}
        {quote ? (
          <p className="mt-1.5 line-clamp-2 text-sm text-foreground/90">"{quote}"</p>
        ) : (
          profile.bio && <p className="mt-1.5 line-clamp-2 text-sm text-muted">{profile.bio}</p>
        )}
        {isMentor && expertise.length > 0 && (
          <p className="mt-1.5 text-xs text-muted">
            Can help with {expertise.slice(0, MAX_EXPERTISE_SHOWN).join(", ")}
            {expertise.length > MAX_EXPERTISE_SHOWN && ` and ${expertise.length - MAX_EXPERTISE_SHOWN} more`}
          </p>
        )}

        <div className="mt-3 flex items-center gap-2">
          {isConnected ? (
            <Button size="sm" variant="outline" disabled>
              <Check className="mr-1.5 h-4 w-4" /> Requested
            </Button>
          ) : (
            <Button size="sm" onClick={() => onConnect(profile.id)}>Connect</Button>
          )}
          <Button size="sm" variant="outline" onClick={() => setViewing(true)}>View profile</Button>
          <Button
            size="sm"
            variant="ghost"
            className={isSaved ? "text-primary" : "text-muted"}
            onClick={() => onSave(profile.id)}
          >
            <Heart className={`mr-1.5 h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
            {isSaved ? "Saved" : "Save"}
          </Button>
        </div>
      </div>
      <ProfileDialog profile={profile} open={viewing} onOpenChange={setViewing} isConnected={isConnected} onConnect={(id) => { setViewing(false); onConnect(id); }} />
    </article>
  );
}
