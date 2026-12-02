import { useRef, useState } from "react";
import { Camera, Pencil, Trash2 } from "lucide-react";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { CARD_LIMITS, DEFAULT_MEETING_MINUTES, type CardDetails, type UserProfile } from "../connect/types";
import { MinutePicker } from "../connect/MinutePicker";
import { isMentorProfile, profileToCard } from "./liveCards";
import { PlayerCardBack, PlayerCardFront } from "./PlayerCard";
import { PhotoCropper } from "./PhotoCropper";

interface CardEditorProps {
  me: UserProfile;
  /** Saves the card details plus any profile fields (photo, sport, major...) changed in the editor. */
  onSave: (details: CardDetails, profileUpdates: Partial<UserProfile>) => Promise<boolean>;
}

/** Lets a member choose what goes on their own player card, with a live preview. */
export function CardEditor({ me, onSave }: CardEditorProps) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<CardDetails>({});
  const [tagsText, setTagsText] = useState("");
  const [side, setSide] = useState<"front" | "back">("front");
  const [photo, setPhoto] = useState<string | undefined>(undefined);
  const [photoError, setPhotoError] = useState("");
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [about, setAbout] = useState({ sport: "", major: "", university: "", location: "", company: "" });
  const [minutes, setMinutes] = useState(DEFAULT_MEETING_MINUTES);
  const fileRef = useRef<HTMLInputElement>(null);

  const mentor = isMentorProfile(me);
  const tags = tagsText.split(",").map((t) => t.trim().slice(0, CARD_LIMITS.tag)).filter(Boolean).slice(0, CARD_LIMITS.tags);
  const details: CardDetails = { ...trimAll(draft), tags };
  const preview = profileToCard({ ...me, ...about, photo, card: details });

  const onPickPhoto = (file?: File) => {
    if (!file) return;
    setPhotoError("");
    if (!file.type.startsWith("image/")) return setPhotoError("Please choose an image file.");
    if (file.size > 15 * 1024 * 1024) return setPhotoError("That image is too large. Try one under 15 MB.");
    setCropSrc(URL.createObjectURL(file));
  };

  const closeCropper = () => {
    if (cropSrc) URL.revokeObjectURL(cropSrc);
    setCropSrc(null);
  };

  const startEditing = (isOpen: boolean) => {
    if (isOpen) {
      setDraft(me.card ?? {});
      setTagsText((me.card?.tags ?? []).join(", "));
      setSide("front");
      setPhoto(me.photo);
      setMinutes(me.meetingMinutes ?? DEFAULT_MEETING_MINUTES);
      setPhotoError("");
      setCropSrc(null);
      setAbout({
        sport: me.sport ?? "",
        major: me.major ?? "",
        university: me.university ?? "",
        location: me.location ?? "",
        company: me.company ?? "",
      });
    }
    setOpen(isOpen);
  };

  const save = async () => {
    setSaving(true);
    const ok = await onSave(details, {
      photo,
      sport: about.sport.trim(),
      major: about.major.trim(),
      university: about.university.trim(),
      location: about.location.trim(),
      company: about.company.trim(),
      ...(mentor ? { meetingMinutes: minutes } : {}),
    });
    setSaving(false);
    if (ok) setOpen(false);
  };

  const field = (key: Exclude<keyof CardDetails, "tags">) => ({
    id: `card-${key}`,
    value: draft[key] ?? "",
    maxLength: CARD_LIMITS[key],
    onChange: (e: { target: { value: string } }) =>
      setDraft((d) => ({ ...d, [key]: key === "number" ? e.target.value.replace(/\D/g, "") : e.target.value })),
  });

  return (
    <Dialog open={open} onOpenChange={startEditing}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="w-full">
          <Pencil /> Edit my card
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-border bg-card sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Edit your player card</DialogTitle>
          <DialogDescription>
            Leave a field blank to use what's in your profile. Other members see this card.
          </DialogDescription>
        </DialogHeader>

        {cropSrc ? (
          <PhotoCropper
            src={cropSrc}
            onCancel={closeCropper}
            onDone={(url) => {
              setPhoto(url);
              closeCropper();
            }}
          />
        ) : (
        <div className="grid gap-8 md:grid-cols-[1fr_auto]">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <div className="flex items-center gap-4">
              <div className="h-20 w-16 shrink-0 overflow-hidden bg-card-raised">
                {photo ? (
                  <img src={photo} alt="Your card photo" className="h-full w-full object-cover object-top" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-xs text-muted">No photo</span>
                )}
              </div>
              <div className="space-y-1.5">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    onPickPhoto(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                    <Camera /> {photo ? "Change photo" : "Add photo"}
                  </Button>
                  {photo && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => setPhoto(undefined)}>
                      <Trash2 /> Remove
                    </Button>
                  )}
                </div>
                {photoError ? (
                  <p className="text-xs text-destructive">{photoError}</p>
                ) : (
                  <p className="text-xs text-muted">Pick a picture, then crop it yourself.</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-[6rem_1fr] gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="card-number" className="text-sm">Number</Label>
                <Input {...field("number")} inputMode="numeric" placeholder={preview.number} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="card-position" className="text-sm">Position or event</Label>
                <Input {...field("position")} placeholder={mentor ? "Linebacker" : "Forward, 400m, Bars..."} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="card-classYear" className="text-sm">{mentor ? "Class of" : "Year"}</Label>
              <Input {...field("classYear")} placeholder={mentor ? "Class of 2019" : "Junior"} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="card-quote" className="text-sm">{mentor ? "Why I mentor" : "What I'm working on"}</Label>
              <Textarea
                {...field("quote")}
                rows={3}
                placeholder={mentor ? "The best advice I ever got..." : "Landing a summer internship..."}
              />
              <p className="text-right text-xs text-muted">{(draft.quote ?? "").length}/{CARD_LIMITS.quote}</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="card-tags" className="text-sm">{mentor ? "Ask me about" : "Looking for"}</Label>
              <Input
                id="card-tags"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Up to 3, separated by commas"
              />
              <p className="text-xs text-muted">These also help us match you.</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="card-bestTime" className="text-sm">Best time to talk</Label>
              <Input {...field("bestTime")} placeholder="Evenings, 15-min calls" />
            </div>

            {mentor && (
              <div className="space-y-1.5">
                <Label className="text-sm">Preferred meeting length</Label>
                <MinutePicker value={minutes} onChange={setMinutes} label="Preferred meeting length" />
              </div>
            )}

            <fieldset className="space-y-3 border-t border-border pt-4">
              <legend className="pr-2 text-sm font-semibold">Athletic &amp; academic details</legend>
              <p className="text-xs text-muted">Saved to your profile, so they also show in Settings and drive your matches.</p>
              <div className="grid grid-cols-2 gap-3">
                {([
                  ["sport", "Sport", "Dance"],
                  ["major", "Major", "Computer Science"],
                  ["university", "University", "NC State"],
                  ["location", "Location", "Raleigh, NC"],
                ] as const).map(([key, label, placeholder]) => (
                  <div key={key} className="space-y-1.5">
                    <Label htmlFor={`about-${key}`} className="text-sm">{label}</Label>
                    <Input
                      id={`about-${key}`}
                      value={about[key]}
                      placeholder={placeholder}
                      onChange={(e) => setAbout((a) => ({ ...a, [key]: e.target.value }))}
                    />
                  </div>
                ))}
              </div>
              {mentor && (
                <div className="space-y-1.5">
                  <Label htmlFor="about-company" className="text-sm">Company</Label>
                  <Input
                    id="about-company"
                    value={about.company}
                    placeholder="Where you work now"
                    onChange={(e) => setAbout((a) => ({ ...a, company: e.target.value }))}
                  />
                </div>
              )}
            </fieldset>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save card"}</Button>
            </div>
          </form>

          {/* Live preview */}
          <div className="order-first flex flex-col items-center gap-3 md:order-none">
            <div className="aspect-[5/7] w-56">
              {side === "front" ? <PlayerCardFront card={preview} /> : <PlayerCardBack card={preview} />}
            </div>
            <div className="flex rounded-lg border border-border p-0.5 text-xs" role="group" aria-label="Preview side">
              {(["front", "back"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={side === s}
                  onClick={() => setSide(s)}
                  className={`rounded-md px-3 py-1 font-medium capitalize ${side === s ? "bg-primary text-primary-foreground" : "text-muted hover:text-foreground"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** Trims text fields and drops empty ones, so blanks fall back to profile info. */
function trimAll(details: CardDetails): CardDetails {
  const out: CardDetails = {};
  for (const key of ["number", "position", "classYear", "quote", "bestTime"] as const) {
    const value = details[key]?.trim();
    if (value) out[key] = value;
  }
  return out;
}
