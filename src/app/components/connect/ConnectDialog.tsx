import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { apiRequest, getSession } from "/utils/api";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { Textarea } from "../ui/textarea";
import { RoleBadge } from "./ProfileDialog";
import { isSampleId } from "./sampleProfiles";
import { suggestMessage } from "./suggestMessage";
import { isMentorProfile } from "../cards/liveCards";
import { MinutePicker } from "./MinutePicker";
import { DEFAULT_MEETING_MINUTES, type UserProfile } from "./types";

const MAX_LENGTH = 1000;

interface ConnectDialogProps {
  me: UserProfile | null | undefined;
  /** Who to message. The dialog is open while this is set. */
  target: UserProfile | null;
  onClose: () => void;
  /** Called after the request and message went through. */
  onSent: (targetId: string) => void;
}

/** Connect = a connection request plus a first message. We suggest one, and the member can edit it and send. */
export function ConnectDialog({ me, target, onClose, onSent }: ConnectDialogProps) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [minutes, setMinutes] = useState(DEFAULT_MEETING_MINUTES);

  // Students ask a mentor for a meeting. Everyone else just sends a message.
  const requestsMeeting = !!target && isMentorProfile(target) && !(me && isMentorProfile(me));

  // Write a fresh suggestion each time someone new is picked.
  useEffect(() => {
    if (target) {
      setText(suggestMessage(me, target));
      setMinutes(target.meetingMinutes ?? DEFAULT_MEETING_MINUTES);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target?.id]);

  const send = async () => {
    const note = text.trim();
    if (!target || !note || sending) return;
    const message = requestsMeeting ? `${note}\n\nMeeting request: ${minutes} minutes` : note;
    setSending(true);
    try {
      const session = await getSession();
      if (!session) throw new Error("Not signed in");
      const token = session.access_token;
      const sample = isSampleId(target.id);

      if (!sample) {
        const connectRes = await apiRequest("/connect", { method: "POST", token, body: { targetUserId: target.id } });
        if (!connectRes.ok) throw new Error(`connect ${connectRes.status}`);
      }

      const res = await apiRequest("/messages", {
        method: "POST",
        token,
        body: {
          toUserId: target.id,
          text: message,
          meetingMinutes: requestsMeeting ? minutes : undefined,
          // Sample people aren't real accounts, so tell the server who the conversation is with.
          recipient: sample
            ? {
                name: target.name,
                userType: target.userType,
                photo: target.photo,
                sport: target.sport,
                sector: target.sector,
                company: target.company,
              }
            : undefined,
        },
      });
      if (!res.ok) throw new Error(`messages ${res.status}`);

      toast.success(`Message sent to ${target.name.split(" ")[0]}`, { description: "You'll see the conversation in your Inbox." });
      onSent(target.id);
      onClose();
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Couldn't send that. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={!!target} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="border-border bg-card sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Connect with {target?.name}</DialogTitle>
          <DialogDescription className="flex flex-wrap items-center gap-2">
            {target && <RoleBadge profile={target} />}
            {target?.company && <span>Works at {target.company}</span>}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <label htmlFor="connect-message" className="text-sm font-medium text-foreground">
            Your message
          </label>
          <Textarea
            id="connect-message"
            rows={8}
            maxLength={MAX_LENGTH}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <p className="text-xs text-muted">We wrote this from both your profiles. Edit it however you like, or just send it.</p>
        </div>

        {requestsMeeting && (
          <div className="space-y-2">
            <span className="text-sm font-medium text-foreground">Request a meeting</span>
            <MinutePicker value={minutes} onChange={setMinutes} label="Meeting length" />
            <p className="text-xs text-muted">
              {target?.name.split(" ")[0]} prefers {target?.meetingMinutes ?? DEFAULT_MEETING_MINUTES} minutes. Adjust it if you need more or less time.
            </p>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="button" onClick={send} disabled={sending || !text.trim()}>
            <Send /> {sending ? "Sending..." : "Send"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
