import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { OnboardingAbout } from "./OnboardingAbout";
import { OnboardingUserType } from "./OnboardingUserType";
import { OnboardingExperience, type ExperienceData } from "./OnboardingExperience";
import { OnboardingAdditionalInfo } from "./OnboardingAdditionalInfo";
import { OnboardingMentorInfo } from "./OnboardingMentorInfo";
import { isMentorType } from "../cards/liveCards";
import { supabase } from "/utils/supabase/client";
import { apiRequest } from "/utils/api";
import secondHalfLogo from "../../../imports/second-half-logo-1.png";

export function OnboardingFlow() {
  const [currentPage, setCurrentPage] = useState(0);
  const [profileData, setProfileData] = useState<any>({});
  const navigate = useNavigate();

  const handleNext = () => {
    setCurrentPage((prev) => prev + 1);
  };

  const handleBack = () => {
    setCurrentPage((prev) => Math.max(0, prev - 1));
  };

  const handleUserTypeSelection = (type: string) => {
    setProfileData({ ...profileData, userType: type });
    handleNext();
  };

  /** Alumni and other mentors get the mentor version of the last step. */
  const mentor = isMentorType(profileData.userType ?? "");

  const handleExperience = (data: ExperienceData) => {
    setProfileData({ ...profileData, ...data });
    handleNext();
  };

  const handleComplete = async (finalData: any) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Combine all collected data
      const completeProfile = {
        ...profileData,
        ...finalData,
        // Blank fields on the last step shouldn't wipe what an earlier step collected (LinkedIn link, current job).
        linkedinUrl: finalData.linkedinUrl || profileData.linkedinUrl,
        jobTitle: finalData.jobTitle || profileData.jobTitle,
        company: finalData.company || profileData.company,
        name: session.user.user_metadata?.name,
        email: session.user.email,
      };

      // Save profile to backend
      const response = await apiRequest("/profile", { method: "POST", token: session.access_token, body: completeProfile });

      if (response.status === 403) {
        // e.g. a Student-Athlete profile on an account without an @ncsu.edu email
        const data = await response.json().catch(() => ({}));
        toast.error(data.error || "You can't choose that role with this account.");
        setCurrentPage(1); // back to the role step
        return;
      }

      if (!response.ok) console.error("Failed to save profile");
      // Continue into the app even if the save failed for another reason
      navigate("/connect");
    } catch (error) {
      console.error("Error saving profile:", error);
      // Still navigate even if save fails
      navigate("/connect");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header with Logo - Hide on first page */}
      {currentPage > 0 && (
        <div className="bg-card border-b border-border px-8 py-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <img src={secondHalfLogo} alt="Second Half" className="h-10" />
            </div>

            {/* Progress Indicator */}
            <div>
              <div className="flex items-center gap-2">
                {[0, 1, 2, 3].map((step) => (
                  <div
                    key={step}
                    className={`flex-1 h-2 rounded-full transition-colors ${
                      currentPage >= step ? "bg-primary" : "bg-card-raised"
                    }`}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-xs text-muted">About</span>
                <span className="text-xs text-muted">Role</span>
                <span className="text-xs text-muted">Experience</span>
                <span className="text-xs text-muted">{mentor ? "Mentoring" : "Info"}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Page Content */}
      <div className="flex-1">
        {currentPage === 0 && <OnboardingAbout onNext={handleNext} onBack={handleBack} />}
        {currentPage === 1 && <OnboardingUserType onNext={handleUserTypeSelection} onBack={handleBack} />}
        {currentPage === 2 && <OnboardingExperience mentor={mentor} onNext={handleExperience} onBack={handleBack} />}
        {currentPage === 3 && mentor && (
          <OnboardingMentorInfo
            userType={profileData.userType}
            initial={{ jobTitle: profileData.jobTitle, company: profileData.company, linkedinUrl: profileData.linkedinUrl }}
            onComplete={handleComplete}
            onBack={handleBack}
          />
        )}
        {currentPage === 3 && !mentor && <OnboardingAdditionalInfo onComplete={handleComplete} onBack={handleBack} />}
      </div>
    </div>
  );
}