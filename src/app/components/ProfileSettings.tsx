import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { supabase } from "/utils/supabase/client";
import { apiRequest } from "/utils/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Switch } from "./ui/switch";
import { User, Mail, GraduationCap, Trophy, MapPin, Briefcase, Target, Monitor, Moon, Sun } from "lucide-react";
import { Logo, type LogoTheme } from "./Logo";
import { toast } from "sonner";

interface ProfileSettingsProps {
  open: boolean;
  onClose: () => void;
  isOnline: boolean;
  onOnlineStatusChange: (isOnline: boolean) => void;
}

export function ProfileSettings({ open, onClose, isOnline, onOnlineStatusChange }: ProfileSettingsProps) {
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const { theme = "system", setTheme } = useTheme();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    bio: "",
    sport: "",
    university: "",
    major: "",
    location: "",
    whyConnect: "",
  });

  useEffect(() => {
    if (open) {
      loadProfile();
    }
  }, [open]);

  const loadProfile = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const response = await apiRequest(`/profile/${session.user.id}`, { token: session.access_token });

      if (response.ok) {
        const data = await response.json();
        setProfile(data.profile);
        if (["system", "dark", "light"].includes(data.profile.theme)) {
          setTheme(data.profile.theme);
        }
        setFormData({
          name: data.profile.name || "",
          email: data.profile.email || "",
          bio: data.profile.bio || "",
          sport: data.profile.sport || "",
          university: data.profile.university || "",
          major: data.profile.major || "",
          location: data.profile.location || "",
          whyConnect: data.profile.whyConnect || "",
        });
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    }
  };

  const handleThemeChange = async (nextTheme: "system" | "dark" | "light") => {
    setTheme(nextTheme);
    setProfile((current: any) => ({ ...current, theme: nextTheme }));

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const response = await apiRequest("/profile", {
        method: "POST",
        token: session.access_token,
        body: { ...profile, ...formData, theme: nextTheme },
      });

      if (!response.ok) {
        throw new Error("Failed to save theme");
      }
    } catch (error) {
      console.error("Error saving theme:", error);
      toast.error("Theme changed locally, but could not sync to your profile");
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const response = await apiRequest("/profile", {
        method: "POST",
        token: session.access_token,
        body: { ...profile, ...formData },
      });

      if (response.ok) {
        toast.success("Profile updated successfully!");
        onClose();
      } else {
        toast.error("Failed to update profile");
      }
    } catch (error) {
      console.error("Error saving profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleOnlineToggle = async (checked: boolean) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const response = await apiRequest("/online-status", { method: "POST", token: session.access_token, body: { isOnline: checked } });

      if (response.ok) {
        onOnlineStatusChange(checked);
        toast.success(checked ? "You're now online" : "You're now offline");
      }
    } catch (error) {
      console.error("Error updating online status:", error);
      toast.error("Failed to update online status");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-card border-border text-foreground max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <User className="w-6 h-6 text-primary" />
            Account Settings
          </DialogTitle>
          <DialogDescription className="text-muted">
            Update your profile information and preferences
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Appearance */}
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Appearance</h3>
              <p className="text-sm text-muted">Choose how Second Half looks on this device.</p>
            </div>
            <div className="rounded-xl border border-border bg-card-raised p-4">
              <div className="mb-4 flex min-h-16 items-center justify-center rounded-lg border border-border bg-card">
                <Logo
                  size={40}
                  theme={(theme === "system" ? "auto" : theme) as LogoTheme}
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { value: "system", label: "System", icon: Monitor },
                  { value: "dark", label: "Dark", icon: Moon },
                  { value: "light", label: "Light", icon: Sun },
                ].map((option) => {
                  const Icon = option.icon;
                  const selected = theme === option.value;
                  return (
                    <Button
                      key={option.value}
                      type="button"
                      variant="outline"
                      onClick={() => handleThemeChange(option.value as "system" | "dark" | "light")}
                      className={`h-auto flex-col items-stretch gap-3 p-3 ${
                        selected ? "!border-primary" : ""
                      }`}
                    >
                      <span
                        className={`h-8 rounded-md border ${
                          option.value === "dark"
                            ? "border-[#242932] bg-[#0B0D10]"
                            : option.value === "light"
                              ? "border-[#E3E6EB] bg-[#F7F8FA]"
                              : "border-border bg-[linear-gradient(90deg,#F7F8FA_50%,#0B0D10_50%)]"
                        }`}
                      />
                      <span className="flex items-center justify-center gap-2">
                        <Icon className="size-4" />
                        {option.label}
                      </span>
                    </Button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Online Status Toggle */}
          <div className="flex items-center justify-between p-4 bg-card-raised rounded-lg border border-border">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-success' : 'bg-muted'}`} />
              <div>
                <p className="font-medium text-foreground">Online Status</p>
                <p className="text-sm text-muted">
                  {isOnline ? "You're visible to others" : "You appear offline"}
                </p>
              </div>
            </div>
            <Switch
              checked={isOnline}
              onCheckedChange={handleOnlineToggle}
            />
          </div>

          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="name" className="text-foreground flex items-center gap-2 mb-2">
                <User className="w-4 h-4" />
                Full Name
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-card-raised border-border text-foreground"
              />
            </div>

            <div>
              <Label htmlFor="email" className="text-foreground flex items-center gap-2 mb-2">
                <Mail className="w-4 h-4" />
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="bg-card-raised border-border text-foreground"
                disabled
              />
              <p className="text-xs text-muted mt-1">Email cannot be changed</p>
            </div>

            <div>
              <Label htmlFor="bio" className="text-foreground flex items-center gap-2 mb-2">
                <User className="w-4 h-4" />
                Bio
              </Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="bg-card-raised border-border text-foreground min-h-[100px]"
                placeholder="Tell others about yourself..."
              />
            </div>
          </div>

          {/* Athletic & Academic Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground border-b border-border pb-2">
              Athletic & Academic Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="sport" className="text-foreground flex items-center gap-2 mb-2">
                  <Trophy className="w-4 h-4" />
                  Sport
                </Label>
                <Input
                  id="sport"
                  value={formData.sport}
                  onChange={(e) => setFormData({ ...formData, sport: e.target.value })}
                  className="bg-card-raised border-border text-foreground"
                  placeholder="e.g., Basketball"
                />
              </div>

              <div>
                <Label htmlFor="university" className="text-foreground flex items-center gap-2 mb-2">
                  <GraduationCap className="w-4 h-4" />
                  University
                </Label>
                <Input
                  id="university"
                  value={formData.university}
                  onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                  className="bg-card-raised border-border text-foreground"
                  placeholder="e.g., UCLA"
                />
              </div>

              <div>
                <Label htmlFor="major" className="text-foreground flex items-center gap-2 mb-2">
                  <Briefcase className="w-4 h-4" />
                  Major
                </Label>
                <Input
                  id="major"
                  value={formData.major}
                  onChange={(e) => setFormData({ ...formData, major: e.target.value })}
                  className="bg-card-raised border-border text-foreground"
                  placeholder="e.g., Business Administration"
                />
              </div>

              <div>
                <Label htmlFor="location" className="text-foreground flex items-center gap-2 mb-2">
                  <MapPin className="w-4 h-4" />
                  Location
                </Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="bg-card-raised border-border text-foreground"
                  placeholder="e.g., Los Angeles, CA"
                />
              </div>
            </div>
          </div>

          {/* Connection Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground border-b border-border pb-2">
              Connection Information
            </h3>

            <div>
              <Label htmlFor="whyConnect" className="text-foreground flex items-center gap-2 mb-2">
                <Target className="w-4 h-4" />
                Why should people connect with you?
              </Label>
              <Textarea
                id="whyConnect"
                value={formData.whyConnect}
                onChange={(e) => setFormData({ ...formData, whyConnect: e.target.value })}
                className="bg-card-raised border-border text-foreground min-h-[100px]"
                placeholder="Share what you're passionate about and how you can help others..."
              />
              <p className="text-xs text-muted mt-1">
                This will be displayed on your profile card to help others understand your value
              </p>
            </div>
          </div>

          {/* User Type Badge */}
          {profile?.userType && (
            <div className="p-4 bg-card-raised rounded-lg border border-border">
              <p className="text-sm text-muted mb-2">Account Type</p>
              <Badge variant="secondary" className="bg-primary/15 text-primary">
                {profile.userType}
              </Badge>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-border pt-4">
          <Button
            variant="outline"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
