import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Card } from "../ui/card";
import { ArrowRight, ArrowLeft, Upload, Linkedin, Plus, X } from "lucide-react";
import { Checkbox } from "../ui/checkbox";
import { PhotoCropper } from "../cards/PhotoCropper";
import { isLinkedInUrl, parsePositionsCsv } from "./linkedinImport";
import type { WorkExperience } from "../connect/types";

/** What this step collects. The flow merges it into the profile. */
export interface ExperienceData {
  photo?: string;
  linkedinUrl?: string;
  experiences: WorkExperience[];
  /** Current role: the newest job marked current, or the first one listed. */
  jobTitle?: string;
  company?: string;
}

interface OnboardingExperienceProps {
  /** Mentors (alumni, employers...) see career-focused wording and can't skip their work history. */
  mentor?: boolean;
  onNext: (data: ExperienceData) => void;
  onBack: () => void;
}

type Experience = WorkExperience;

export function OnboardingExperience({ mentor = false, onNext, onBack }: OnboardingExperienceProps) {
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [showLinkedIn, setShowLinkedIn] = useState(false);
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [importError, setImportError] = useState("");
  const [importNote, setImportNote] = useState("");
  const [noExperience, setNoExperience] = useState(false);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newExperience, setNewExperience] = useState({
    title: "",
    employmentType: "",
    company: "",
    current: false,
  });

  /** Picking a photo opens the cropper so the member frames their own face. */
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !file.type.startsWith("image/")) return;
    setCropSrc(URL.createObjectURL(file));
  };

  const closeCropper = () => {
    if (cropSrc) URL.revokeObjectURL(cropSrc);
    setCropSrc(null);
  };

  /** Reads Positions.csv from LinkedIn's data download and adds those jobs. */
  const importPositions = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setImportError("");
    setImportNote("");
    try {
      const positions = parsePositionsCsv(await file.text());
      if (positions.length === 0) throw new Error("We didn't find any jobs in that file.");
      const key = (x: Experience) => `${x.title}|${x.company}`.toLowerCase();
      const seen = new Set(experiences.map(key));
      const added = positions.filter((p) => !seen.has(key(p)));
      setNoExperience(false);
      setExperiences([...experiences, ...added]);
      setImportNote(`Added ${added.length} role${added.length === 1 ? "" : "s"}. You can edit or remove them below.`);
    } catch (error) {
      setImportError(error instanceof Error ? error.message : "Couldn't read that file.");
    }
  };

  const finish = () => {
    const list = noExperience ? [] : experiences;
    const now = list.find((x) => x.current) ?? list[0];
    onNext({
      photo: profilePicture ?? undefined,
      linkedinUrl: linkedinUrl.trim() || undefined,
      experiences: list,
      jobTitle: now?.title,
      company: now?.company,
    });
  };

  const addExperience = () => {
    if (newExperience.title && newExperience.company) {
      setExperiences([
        ...experiences,
        { ...newExperience, id: Date.now().toString() },
      ]);
      setNewExperience({ title: "", employmentType: "", company: "", current: false });
      setShowAddForm(false);
    }
  };

  const removeExperience = (id: string) => {
    setExperiences(experiences.filter((exp) => exp.id !== id));
  };

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">
            {mentor ? "Your career" : "Experience & Profile"}
          </h1>
          <p className="text-lg text-foreground/80">
            {mentor ? "Students will see your current role on your player card" : "Tell us about your background"}
          </p>
        </div>

        <Card className="bg-card-raised border-border p-6">
          <div className="space-y-6">
            {/* Profile Picture */}
            <div>
              <Label className="text-foreground/80 mb-3 block">Profile Picture</Label>
              {cropSrc ? (
                <PhotoCropper
                  src={cropSrc}
                  onCancel={closeCropper}
                  onDone={(url) => {
                    setProfilePicture(url);
                    closeCropper();
                  }}
                />
              ) : (
              <div className="flex items-center gap-4">
                {profilePicture ? (
                  <img
                    src={profilePicture}
                    alt="Profile"
                    className="w-20 h-24 object-cover border-2 border-border"
                  />
                ) : (
                  <div className="w-20 h-24 bg-card-raised flex items-center justify-center">
                    <Upload className="h-8 w-8 text-muted" />
                  </div>
                )}
                <label className="cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <Button type="button" variant="outline" className="border-border text-foreground/80 hover:bg-card-raised">
                    {profilePicture ? "Change Photo" : "Upload Photo"}
                  </Button>
                </label>
              </div>
              )}
            </div>

            {/* Import LinkedIn */}
            <div className="space-y-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowLinkedIn((open) => !open)}
                aria-expanded={showLinkedIn}
                className="w-full border-border text-foreground/80 hover:bg-card-raised"
              >
                <Linkedin className="mr-2 h-4 w-4" />
                Import from LinkedIn
              </Button>

              {showLinkedIn && (
                <div className="space-y-4 border border-border bg-card p-4 text-sm">
                  <p className="text-muted">
                    LinkedIn doesn't let other sites read your profile, so this takes two quick steps. Both are optional.
                  </p>

                  <div className="space-y-2">
                    <Label htmlFor="li-url" className="text-foreground/80">1. Your profile link</Label>
                    <Input
                      id="li-url"
                      type="url"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/yourname"
                      className="bg-card-raised border-border text-foreground"
                    />
                    {linkedinUrl && !isLinkedInUrl(linkedinUrl) && (
                      <p className="text-xs text-destructive">That doesn't look like a LinkedIn profile link (linkedin.com/in/...).</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="li-file" className="text-foreground/80">2. Your work history</Label>
                    <ol className="list-decimal space-y-1 pl-5 text-xs text-muted">
                      <li>
                        Open{" "}
                        <a
                          href="https://www.linkedin.com/mypreferences/d/download-my-data"
                          target="_blank"
                          rel="noreferrer"
                          className="text-primary underline"
                        >
                          LinkedIn's data download page
                        </a>
                        , pick Positions, and request the archive.
                      </li>
                      <li>LinkedIn emails you a link. It can take a few minutes, sometimes longer.</li>
                      <li>Unzip it and upload the file named Positions.csv here.</li>
                    </ol>
                    <input
                      id="li-file"
                      type="file"
                      accept=".csv,text/csv"
                      onChange={importPositions}
                      className="block w-full text-xs text-muted file:mr-3 file:border file:border-border file:bg-card-raised file:px-3 file:py-1.5 file:text-foreground"
                    />
                    {importError && <p className="text-xs text-destructive">{importError}</p>}
                    {importNote && <p className="text-xs text-success">{importNote}</p>}
                  </div>
                </div>
              )}
            </div>

            {/* No Experience Checkbox (students only) */}
            {!mentor && (
            <div className="flex items-center space-x-2 pb-4 border-b border-border">
              <Checkbox
                id="no-experience"
                checked={noExperience}
                onCheckedChange={(checked) => setNoExperience(checked as boolean)}
              />
              <label
                htmlFor="no-experience"
                className="text-sm text-foreground/80 cursor-pointer"
              >
                I don't have any experience yet
              </label>
            </div>
            )}

            {/* Experiences List */}
            {!noExperience && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-foreground/80">{mentor ? "Where you've worked" : "Work Experience"}</Label>
                  {!showAddForm && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setShowAddForm(true)}
                      className="bg-primary hover:bg-primary/90"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Role
                    </Button>
                  )}
                </div>

                {/* Existing Experiences */}
                {experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="bg-card-raised p-4 rounded-lg flex items-start justify-between"
                  >
                    <div>
                      <h4 className="text-foreground font-semibold">{exp.title}</h4>
                      <p className="text-sm text-muted">{exp.company}</p>
                      {exp.current && <p className="text-xs font-semibold text-primary">Current role</p>}
                      {exp.employmentType && (
                        <p className="text-xs text-muted">{exp.employmentType}</p>
                      )}
                    </div>
                    <button
                      onClick={() => removeExperience(exp.id)}
                      className="text-muted hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}

                {/* Add Experience Form */}
                {showAddForm && (
                  <div className="bg-card-raised p-4 rounded-lg space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-foreground/80">
                        Title
                      </Label>
                      <Input
                        id="title"
                        value={newExperience.title}
                        onChange={(e) =>
                          setNewExperience({ ...newExperience, title: e.target.value })
                        }
                        className="bg-card-raised border-border text-foreground"
                        placeholder="e.g., Marketing Intern"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="employment-type" className="text-foreground/80">
                        Employment Type
                      </Label>
                      <Input
                        id="employment-type"
                        value={newExperience.employmentType}
                        onChange={(e) =>
                          setNewExperience({
                            ...newExperience,
                            employmentType: e.target.value,
                          })
                        }
                        className="bg-card-raised border-border text-foreground"
                        placeholder="e.g., Full-time, Part-time, Internship"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="company" className="text-foreground/80">
                        Company/Organization
                      </Label>
                      <Input
                        id="company"
                        value={newExperience.company}
                        onChange={(e) =>
                          setNewExperience({ ...newExperience, company: e.target.value })
                        }
                        className="bg-card-raised border-border text-foreground"
                        placeholder="e.g., Nike"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="current-role"
                        checked={newExperience.current}
                        onCheckedChange={(checked) => setNewExperience({ ...newExperience, current: checked === true })}
                      />
                      <label htmlFor="current-role" className="text-sm text-foreground/80 cursor-pointer">
                        I work here now
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={addExperience}
                        className="bg-primary hover:bg-primary/90"
                      >
                        Add
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setShowAddForm(false)}
                        className="border-border text-foreground/80 hover:bg-gray-600"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>

        <div className="flex justify-center gap-4 mt-8">
          <Button
            onClick={onBack}
            size="lg"
            variant="outline"
            className="border-border text-foreground/80 hover:bg-card-raised px-8 py-6 text-lg"
          >
            <ArrowLeft className="mr-2 h-5 w-5" />
            Back
          </Button>
          <Button
            onClick={finish}
            size="lg"
            className="bg-primary hover:bg-primary/90 text-white px-8 py-6 text-lg"
          >
            Continue
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}