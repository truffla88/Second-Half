import { Check } from "lucide-react";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { isMentorProfile, profileToCard } from "../cards/liveCards";
import { PlayerCard } from "../cards/PlayerCard";
import type { UserProfile } from "./types";

/** Same wording as the player card corner: "Alumni Mentor" or "Student-Athlete" (or the member's own role). */
export function roleLabel(profile: UserProfile) {
  if (isMentorProfile(profile)) {
    return ["Alumnus/a", "Alumni mentor"].includes(profile.userType) ? "Alumni Mentor" : profile.userType;
  }
  return !profile.userType || /student-athlete/i.test(profile.userType) ? "Student-Athlete" : profile.userType;
}

/** The role tag, colored like the player card: yellow for mentors, blue for student-athletes. */
export function RoleBadge({ profile, className = "" }: { profile: UserProfile; className?: string }) {
  const color = isMentorProfile(profile) ? "bg-amber-400" : "bg-sky-300";
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-widest text-[#0b1a33] ${color} ${className}`}>
      {roleLabel(profile)}
    </span>
  );
}

interface ProfileDialogProps {
  profile: UserProfile;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isConnected: boolean;
  onConnect: (id: string) => void;
}

/** A member's profile: their player card, a few details, and a Connect button. */
export function ProfileDialog({ profile, open, onOpenChange, isConnected, onConnect }: ProfileDialogProps) {
  const details = [
    ["Sport", profile.sport],
    ["Major", profile.major],
    ["School", profile.university],
    ["Location", profile.location],
    ["Works at", profile.company],
    ["Field", profile.sector],
  ].filter(([, value]) => !!value) as [string, string][];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-border bg-card sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{profile.name}</DialogTitle>
          <DialogDescription>{roleLabel(profile)}. Tap the card to flip it.</DialogDescription>
        </DialogHeader>

        <div className="grid items-start gap-6 sm:grid-cols-[auto_1fr]">
          <div className="mx-auto w-64">
            <PlayerCard key={profile.id} card={profileToCard(profile)} />
          </div>

          <div className="space-y-4">
            {details.length > 0 && (
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                {details.map(([label, value]) => (
                  <div key={label} className="contents">
                    <dt className="text-muted">{label}</dt>
                    <dd className="text-foreground">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {profile.bio && <p className="text-sm text-foreground/90">{profile.bio}</p>}
            {profile.whyConnect && <p className="text-sm italic text-muted">"{profile.whyConnect}"</p>}

            {isConnected ? (
              <Button size="sm" variant="outline" disabled>
                <Check className="mr-1.5 h-4 w-4" /> Requested
              </Button>
            ) : (
              <Button size="sm" onClick={() => onConnect(profile.id)}>Connect</Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
