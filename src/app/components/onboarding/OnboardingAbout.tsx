import { Button } from "../ui/button";
import { ArrowRight, Users, Target, Heart } from "lucide-react";
import secondHalfLogo from "../../../imports/second-half-logo-1.png";

interface OnboardingAboutProps {
  onNext: () => void;
  onBack: () => void;
}

export function OnboardingAbout({ onNext, onBack }: OnboardingAboutProps) {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-2xl w-full space-y-8">
        <div className="flex justify-center mb-8">
          <img src={secondHalfLogo} alt="Second Half" className="h-24" />
        </div>

        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground">
            Welcome to Second Half
          </h1>
          <p className="text-xl text-foreground/80">
            Connecting student-athlete mentors with the next generation
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mt-12">
          <div className="bg-card-raised border border-border rounded-xl p-6 text-center">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
              <Users className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-foreground font-semibold mb-2">Connect</h3>
            <p className="text-muted text-sm">
              Build meaningful relationships with those who understand your journey
            </p>
          </div>

          <div className="bg-card-raised border border-border rounded-xl p-6 text-center">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
              <Target className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-foreground font-semibold mb-2">Grow</h3>
            <p className="text-muted text-sm">
              Access guidance and resources to excel in sports and beyond
            </p>
          </div>

          <div className="bg-card-raised border border-border rounded-xl p-6 text-center">
            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
              <Heart className="h-6 w-6 text-white" />
            </div>
            <h3 className="text-foreground font-semibold mb-2">Give Back</h3>
            <p className="text-muted text-sm">
              Share your experience to support the next generation of athletes
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-r from-primary/15 to-primary/70/30 border border-primary/50 rounded-xl p-6 mt-8">
          <p className="text-foreground/80 text-center leading-relaxed">
            Whether you're a current student-athlete seeking guidance, a former athlete ready to
            mentor, or a supporter of student-athlete success, Second Half is your platform to
            connect, learn, and thrive beyond the game.
          </p>
        </div>

        <div className="flex justify-center mt-12">
          <Button
            onClick={onNext}
            size="lg"
            className="bg-primary hover:bg-primary/90 text-white px-8 py-6 text-lg"
          >
            Get Started
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}