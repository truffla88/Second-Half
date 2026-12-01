import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Card } from "../ui/card";
import { ArrowRight, ArrowLeft, Upload, Linkedin, Plus, X } from "lucide-react";
import { Checkbox } from "../ui/checkbox";

interface OnboardingExperienceProps {
  onNext: () => void;
  onBack: () => void;
}

interface Experience {
  id: string;
  title: string;
  employmentType: string;
  company: string;
}

export function OnboardingExperience({ onNext, onBack }: OnboardingExperienceProps) {
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [noExperience, setNoExperience] = useState(false);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newExperience, setNewExperience] = useState({
    title: "",
    employmentType: "",
    company: "",
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicture(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const addExperience = () => {
    if (newExperience.title && newExperience.company) {
      setExperiences([
        ...experiences,
        { ...newExperience, id: Date.now().toString() },
      ]);
      setNewExperience({ title: "", employmentType: "", company: "" });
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
            Experience & Profile
          </h1>
          <p className="text-lg text-foreground/80">
            Tell us about your background
          </p>
        </div>

        <Card className="bg-card-raised border-border p-6">
          <div className="space-y-6">
            {/* Profile Picture */}
            <div>
              <Label className="text-foreground/80 mb-3 block">Profile Picture</Label>
              <div className="flex items-center gap-4">
                {profilePicture ? (
                  <img
                    src={profilePicture}
                    alt="Profile"
                    className="w-24 h-24 rounded-full object-cover border-2 border-border"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-card-raised flex items-center justify-center">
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
                    Upload Photo
                  </Button>
                </label>
              </div>
            </div>

            {/* Import LinkedIn */}
            <div>
              <Button
                type="button"
                variant="outline"
                className="w-full border-border text-foreground/80 hover:bg-card-raised"
              >
                <Linkedin className="mr-2 h-4 w-4" />
                Import from LinkedIn
              </Button>
            </div>

            {/* No Experience Checkbox */}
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

            {/* Experiences List */}
            {!noExperience && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-foreground/80">Work Experience</Label>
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
            onClick={onNext}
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