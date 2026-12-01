import { useState } from "react";
import { Pencil } from "lucide-react";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { CARD_LIMITS, type CardDetails, type UserProfile } from "../connect/types";
import { isMentorProfile, profileToCard } from "./liveCards";
import { PlayerCardBack, PlayerCardFront } from "./PlayerCard";

interface CardEditorProps {
  me: UserProfile;
  onSave: (details: CardDetails) => Promise<boolean>;
}

/** Lets a member choose what goes on their own player card, with a live preview. */
export function CardEditor({ me, onSave }: CardEditorProps) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<CardDetails>({});
  const [tagsText, setTagsText] = useState("");
  const [side, setSide] = useState<"front" | "back">("front");

  const mentor = isMentorProfile(me);
  const tags = tagsText.split(",").map((t) => t.trim().slice(0, CARD_LIMITS.tag)).filter(Boolean).slice(0, CARD_LIMITS.tags);
  const details: CardDetails = { ...trimAll(draft), tags };
  const preview = profileToCard({ ...me, card: details });

  const startEditing = (isOpen: boolean) => {
    if (isOpen) {
      setDraft(me.card ?? {});
      setTagsText((me.card?.tags ?? []).join(", "));
      setSide("front");
    }
    setOpen(isOpen);
  };

  const save = async () => {
    setSaving(true);
    const ok = await onSave(details);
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

        <div className="grid gap-8 md:grid-cols-[1fr_auto]">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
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
