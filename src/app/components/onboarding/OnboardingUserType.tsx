import { useState } from "react";
import { Button } from "../ui/button";
import { ArrowRight, ArrowLeft, Check, GraduationCap, Users, Briefcase, BookOpen, Building, Heart, Star } from "lucide-react";

interface OnboardingUserTypeProps {
  onNext: (userType: string) => void;
  onBack: () => void;
}

export function OnboardingUserType({ onNext, onBack }: OnboardingUserTypeProps) {
  const [selectedType, setSelectedType] = useState<string | null>(null);

  const userTypes = [
    {
      id: "student-athlete",
      title: "Student-Athlete",
      description: "Currently enrolled NC State student-athlete (needs an @ncsu.edu email)",
      icon: GraduationCap,
    },
    {
      id: "alumnus",
      title: "Alumnus/a",
      description: "Former student-athlete willing to support",
      icon: Users,
    },
    {
      id: "sector-ambassador",
      title: "Sector Ambassador",
      description: "Career specialist supporting student-athletes",
      icon: Briefcase,
    },
    {
      id: "faculty-staff",
      title: "Faculty/Staff",
      description: "Employee focusing on student-athlete development",
      icon: BookOpen,
    },
    {
      id: "employer",
      title: "Employer",
      description: "Provider of job opportunities",
      icon: Building,
    },
    {
      id: "parent-guardian",
      title: "Parent/Guardian",
      description: "Supporter of student-athletes",
      icon: Heart,
    },
    {
      id: "prospect",
      title: "Prospect",
      description: "Prospective student-athlete",
      icon: Star,
    },
  ];

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-5xl w-full space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">
            Who are you?
          </h1>
          <p className="text-lg text-foreground/80">
            Select the role that best describes you
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-12">
          {userTypes.map((type) => {
            const Icon = type.icon;
            const isSelected = selectedType === type.id;

            return (
              <button
                key={type.id}
                onClick={() => setSelectedType(type.id)}
                className={`relative bg-card-raised border-2 rounded-xl p-6 text-left transition-all hover:scale-105 ${
                  isSelected
                    ? "border-primary bg-primary/20"
                    : "border-border hover:border-border"
                }`}
              >
                {isSelected && (
                  <div className="absolute top-4 right-4 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                )}

                <div className="flex flex-col gap-4">
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      isSelected ? "bg-primary" : "bg-card-raised"
                    }`}
                  >
                    <Icon className="h-6 w-6 text-foreground" />
                  </div>

                  <div>
                    <h3 className="text-foreground font-semibold text-lg mb-1">
                      {type.title}
                    </h3>
                    <p className="text-muted text-sm leading-relaxed">
                      {type.description}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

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
            onClick={() => {
              if (selectedType) {
                const selected = userTypes.find(t => t.id === selectedType);
                onNext(selected?.title || selectedType);
              }
            }}
            disabled={!selectedType}
            size="lg"
            className="bg-primary hover:bg-primary/90 text-white px-8 py-6 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}