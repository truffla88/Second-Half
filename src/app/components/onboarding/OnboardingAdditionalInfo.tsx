import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Card } from "../ui/card";
import { Textarea } from "../ui/textarea";
import { ArrowRight, ArrowLeft, Shield, Eye, Users } from "lucide-react";
import { Checkbox } from "../ui/checkbox";

interface OnboardingAdditionalInfoProps {
  onComplete: (data: any) => void;
  onBack: () => void;
}

export function OnboardingAdditionalInfo({ onComplete, onBack }: OnboardingAdditionalInfoProps) {
  const [hideInterests, setHideInterests] = useState(false);
  const [formData, setFormData] = useState({
    interests: "",
    linkedinUrl: "",
    location: "",
    sport: "",
    major: "",
    university: "",
    professionalSector: "",
    expertise: "",
    whyConnect: "", // Added "Why connect?" field
    visibility: "everyone" as "mentors-only" | "peers-only" | "everyone", // Privacy setting
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Convert expertise string to array
    const expertiseArray = formData.expertise
      ? formData.expertise.split(',').map(item => item.trim()).filter(Boolean)
      : [];
    
    const profileData = {
      ...formData,
      expertise: expertiseArray,
      sector: formData.professionalSector,
    };
    
    onComplete(profileData);
  };

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">
            Additional Information
          </h1>
          <p className="text-lg text-foreground/80">
            Help us personalize your experience and connect you with the right people
          </p>
        </div>

        <Card className="bg-card-raised border-border p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Why Connect? - Featured Field */}
            <div className="space-y-2 p-4 bg-primary/20 border border-primary rounded-lg">
              <Label htmlFor="whyConnect" className="text-primary font-semibold flex items-center gap-2">
                <span className="text-xl">💡</span>
                What do you want help with right now?
              </Label>
              <Textarea
                id="whyConnect"
                value={formData.whyConnect}
                onChange={(e) =>
                  setFormData({ ...formData, whyConnect: e.target.value })
                }
                className="bg-card-raised border-border text-foreground placeholder:text-muted min-h-[100px]"
                placeholder="e.g., Looking for guidance on breaking into consulting, Trying to transition from athletics to tech, Need advice on mental health and performance..."
              />
              <p className="text-xs text-primary">
                This will be displayed on your profile to help others understand how they can support you
              </p>
            </div>

            {/* Interests */}
            <div className="space-y-2">
              <Label htmlFor="interests" className="text-foreground/80">
                Personal Interests / Hobbies / Campus Activities
              </Label>
              <Textarea
                id="interests"
                value={formData.interests}
                onChange={(e) =>
                  setFormData({ ...formData, interests: e.target.value })
                }
                className="bg-card-raised border-border text-foreground placeholder:text-muted min-h-[100px]"
                placeholder="Tell us about your hobbies, interests, and activities..."
              />
              <div className="flex items-center space-x-2 mt-2">
                <Checkbox
                  id="hide-interests"
                  checked={hideInterests}
                  onCheckedChange={(checked) => setHideInterests(checked as boolean)}
                />
                <label
                  htmlFor="hide-interests"
                  className="text-sm text-muted cursor-pointer"
                >
                  Hide on profile
                </label>
              </div>
            </div>

            {/* LinkedIn URL */}
            <div className="space-y-2">
              <Label htmlFor="linkedin" className="text-foreground/80">
                LinkedIn Profile URL
              </Label>
              <Input
                id="linkedin"
                type="url"
                value={formData.linkedinUrl}
                onChange={(e) =>
                  setFormData({ ...formData, linkedinUrl: e.target.value })
                }
                className="bg-card-raised border-border text-foreground placeholder:text-muted"
                placeholder="https://linkedin.com/in/yourprofile"
              />
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location" className="text-foreground/80 [font-family:Inter,sans-serif]">
                Current Location
              </Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                className="bg-card-raised border-border text-foreground placeholder:text-muted"
                placeholder="e.g., Los Angeles, CA"
              />
            </div>

            {/* Custom Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sport" className="text-foreground/80">
                  Sport
                </Label>
                <Input
                  id="sport"
                  value={formData.sport}
                  onChange={(e) =>
                    setFormData({ ...formData, sport: e.target.value })
                  }
                  className="bg-card-raised border-border text-foreground placeholder:text-muted"
                  placeholder="e.g., Basketball"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="major" className="text-foreground/80">
                  Major
                </Label>
                <Input
                  id="major"
                  value={formData.major}
                  onChange={(e) =>
                    setFormData({ ...formData, major: e.target.value })
                  }
                  className="bg-card-raised border-border text-foreground placeholder:text-muted"
                  placeholder="e.g., Business Administration"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="university" className="text-foreground/80">
                University/College
              </Label>
              <Input
                id="university"
                value={formData.university}
                onChange={(e) =>
                  setFormData({ ...formData, university: e.target.value })
                }
                className="bg-card-raised border-border text-foreground placeholder:text-muted"
                placeholder="e.g., Stanford University"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="sector" className="text-foreground/80">
                Professional Sector
              </Label>
              <Input
                id="sector"
                value={formData.professionalSector}
                onChange={(e) =>
                  setFormData({ ...formData, professionalSector: e.target.value })
                }
                className="bg-card-raised border-border text-foreground placeholder:text-muted"
                placeholder="e.g., Marketing, Finance, Technology"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="expertise" className="text-foreground/80">
                Expertise / Skills
              </Label>
              <Textarea
                id="expertise"
                value={formData.expertise}
                onChange={(e) =>
                  setFormData({ ...formData, expertise: e.target.value })
                }
                className="bg-card-raised border-border text-foreground placeholder:text-muted min-h-[100px]"
                placeholder="Enter comma-separated skills (e.g., Mental Health, Career Planning, Leadership)"
              />
            </div>

            {/* Privacy & Visibility Settings */}
            <div className="space-y-3 p-4 bg-card/50 border border-border rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Shield className="w-5 h-5 text-success" />
                <Label className="text-foreground/80 font-semibold">Privacy & Visibility</Label>
              </div>
              <p className="text-sm text-muted mb-4">
                Control who can see your profile on Second Half
              </p>
              
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, visibility: "everyone" })}
                  className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                    formData.visibility === "everyone"
                      ? "border-primary bg-primary/20"
                      : "border-border bg-card-raised hover:border-border"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Eye className={`w-5 h-5 ${formData.visibility === "everyone" ? "text-primary" : "text-muted"}`} />
                      <div>
                        <p className={`font-semibold ${formData.visibility === "everyone" ? "text-primary" : "text-foreground/80"}`}>
                          Everyone
                        </p>
                        <p className="text-xs text-muted">
                          All mentors, peers, and supporters can see you
                        </p>
                      </div>
                    </div>
                    {formData.visibility === "everyone" && (
                      <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full" />
                      </div>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, visibility: "mentors-only" })}
                  className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                    formData.visibility === "mentors-only"
                      ? "border-primary bg-primary/20"
                      : "border-border bg-card-raised hover:border-border"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Shield className={`w-5 h-5 ${formData.visibility === "mentors-only" ? "text-primary" : "text-muted"}`} />
                      <div>
                        <p className={`font-semibold ${formData.visibility === "mentors-only" ? "text-primary" : "text-foreground/80"}`}>
                          Mentors Only
                        </p>
                        <p className="text-xs text-muted">
                          Only mentors and professional supporters can see you
                        </p>
                      </div>
                    </div>
                    {formData.visibility === "mentors-only" && (
                      <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full" />
                      </div>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, visibility: "peers-only" })}
                  className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                    formData.visibility === "peers-only"
                      ? "border-primary bg-primary/20"
                      : "border-border bg-card-raised hover:border-border"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Users className={`w-5 h-5 ${formData.visibility === "peers-only" ? "text-primary" : "text-muted"}`} />
                      <div>
                        <p className={`font-semibold ${formData.visibility === "peers-only" ? "text-primary" : "text-foreground/80"}`}>
                          Peers Only
                        </p>
                        <p className="text-xs text-muted">
                          Only other student-athletes can see you
                        </p>
                      </div>
                    </div>
                    {formData.visibility === "peers-only" && (
                      <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full" />
                      </div>
                    )}
                  </div>
                </button>
              </div>

              <p className="text-xs text-muted mt-3">
                💡 Default: "Everyone" - You can change this anytime in your profile settings
              </p>
            </div>

            <div className="flex justify-center gap-4 mt-8">
              <Button
                type="button"
                size="lg"
                variant="outline"
                className="border-border text-foreground/80 hover:bg-card-raised px-8 py-6 text-lg"
                onClick={onBack}
              >
                <ArrowLeft className="mr-2 h-5 w-5" />
                Back
              </Button>
              <Button
                type="submit"
                size="lg"
                className="bg-primary hover:bg-primary/90 text-white px-8 py-6 text-lg"
              >
                Complete Setup
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
