import type { LucideIcon } from "lucide-react";
import {
  BookOpen, Briefcase, Check, GraduationCap, Heart, MapPin, MessageCircle, Sparkles, Target, Trophy, Zap,
} from "lucide-react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import type { UserProfile, ViewMode } from "./types";

const MAX_EXPERTISE_SHOWN = 4;

// Full class strings (not built from parts) so Tailwind can find them.
const THEMES = {
  mentors: {
    card: "hover:border-primary hover:shadow-primary/10",
    photo: "from-primary to-primary/60",
    badge: "bg-primary/15 text-primary",
    icon: "text-primary",
    buttonVariant: "default",
  },
  peers: {
    card: "hover:border-peer hover:shadow-peer/10",
    photo: "from-peer to-peer/60",
    badge: "bg-peer/15 text-peer",
    icon: "text-peer",
    buttonVariant: "peer",
  },
} as const;

interface ProfileCardProps {
  profile: UserProfile;
  variant: ViewMode;
  isConnected: boolean;
  isSaved: boolean;
  showMatchScore?: boolean;
  onConnect: (id: string) => void;
  onSave: (id: string) => void;
}

/** Photocard-style profile used for both mentors and peers on the Connect page. */
export function ProfileCard({
  profile, variant, isConnected, isSaved, showMatchScore = false, onConnect, onSave,
}: ProfileCardProps) {
  const theme = THEMES[variant];
  const isMentor = variant === "mentors";

  const details: { icon: LucideIcon; value?: string }[] = isMentor
    ? [
        { icon: Briefcase, value: profile.sector },
        { icon: Trophy, value: profile.sport },
        { icon: GraduationCap, value: profile.university },
        { icon: MapPin, value: profile.location },
      ]
    : [
        { icon: BookOpen, value: profile.major },
        { icon: Trophy, value: profile.sport },
        { icon: GraduationCap, value: profile.university },
        { icon: Target, value: profile.currentActivity },
      ];

  const expertise = profile.expertise ?? [];

  return (
    <Card className={`bg-card border-border transition-all duration-200 hover:shadow-lg overflow-hidden ${theme.card}`}>
      <CardContent className="p-0">
        <div className="flex flex-col md:flex-row">
          {/* Photo */}
          <div className={`relative md:w-48 h-64 md:h-auto bg-gradient-to-br flex-shrink-0 ${theme.photo}`}>
            {profile.photo ? (
              <img src={profile.photo} alt={profile.name} className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-primary-foreground text-6xl font-bold">{profile.name.charAt(0)}</span>
              </div>
            )}
            {showMatchScore && !!profile.matchScore && profile.matchScore > 0 && (
              <div className="absolute top-3 right-3">
                <Badge variant="outline" className="border-primary text-primary bg-card/90">
                  <Sparkles className="w-3 h-3 mr-1" />
                  {profile.matchScore}% match
                </Badge>
              </div>
            )}
            {isSaved && (
              <div className="absolute top-3 left-3">
                <Heart className="w-6 h-6 text-primary fill-current drop-shadow-lg" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 p-6">
            <div className="mb-3">
              <h3 className="text-xl font-bold text-foreground mb-1">{profile.name}</h3>
              <Badge variant="secondary" className={theme.badge}>{profile.userType}</Badge>
            </div>

            {isMentor && profile.whyConnect && (
              <div className="mb-4 p-3 bg-primary/10 border border-primary/30 rounded-lg">
                <p className="text-sm text-primary italic">"{profile.whyConnect}"</p>
              </div>
            )}
            {isMentor && profile.bio && <p className="text-muted mb-4 text-sm">{profile.bio}</p>}

            {!isMentor && profile.workingOn && (
              <div className="mb-4 p-3 bg-peer/10 border border-peer/30 rounded-lg">
                <p className="text-xs text-peer font-semibold mb-1">What I'm working on:</p>
                <p className="text-sm text-peer">"{profile.workingOn}"</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              {details.filter((d) => d.value).map(({ icon: Icon, value }, i) => (
                <div key={i} className="flex items-center gap-2 text-muted">
                  <Icon className={`w-4 h-4 ${theme.icon}`} />
                  <span className="text-sm">{value}</span>
                </div>
              ))}
            </div>

            {isMentor && expertise.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {expertise.slice(0, MAX_EXPERTISE_SHOWN).map((skill) => (
                  <Badge key={skill} variant="outline" className="border-border text-muted text-xs">{skill}</Badge>
                ))}
                {expertise.length > MAX_EXPERTISE_SHOWN && (
                  <Badge variant="outline" className="border-border text-muted text-xs">
                    +{expertise.length - MAX_EXPERTISE_SHOWN} more
                  </Badge>
                )}
              </div>
            )}

            <div className="flex gap-3 flex-wrap">
              {isConnected ? (
                <>
                  <Button size="sm" variant="success" disabled>
                    <Check className="w-4 h-4 mr-2" />
                    Connected
                  </Button>
                  <Button size="sm" variant={theme.buttonVariant}>
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Message
                  </Button>
                </>
              ) : (
                <Button size="sm" variant={theme.buttonVariant} onClick={() => onConnect(profile.id)}>
                  <Zap className="w-4 h-4 mr-2" />
                  Connect
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                className={`border-border hover:bg-card-raised ${isSaved ? "text-primary border-primary" : "text-muted"}`}
                onClick={() => onSave(profile.id)}
              >
                <Heart className={`w-4 h-4 mr-2 ${isSaved ? "fill-current" : ""}`} />
                {isSaved ? "Saved" : "Save"}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
