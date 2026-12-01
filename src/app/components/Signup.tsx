import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { AlertCircle } from "lucide-react";
import { supabase } from "/utils/supabase/client";
import { apiRequest } from "/utils/api";
import { friendlyError } from "/utils/errors";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";

type Role = "student" | "mentor";

/** Students must use their NC State email. The backend enforces this too. */
const STUDENT_EMAIL_DOMAIN = "ncsu.edu";
const isNcsuEmail = (email: string) => email.trim().toLowerCase().endsWith(`@${STUDENT_EMAIL_DOMAIN}`);

const inputClass = "bg-card-raised border-border text-foreground placeholder:text-muted";

export function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("student");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const isStudent = role === "student";

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (isStudent && !isNcsuEmail(email)) {
      setError(`Student-athletes need to sign up with their @${STUDENT_EMAIL_DOMAIN} email.`);
      return;
    }

    setLoading(true);
    try {
      const response = await apiRequest("/signup", { method: "POST", body: { email, password, name, role } });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to create account");
        return;
      }

      // Sign the new user in so onboarding can save their profile.
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError) {
        console.error("Sign-in after sign-up failed:", signInError);
        setError("Account created, but we couldn't sign you in. Please sign in to continue.");
        return;
      }

      navigate("/onboarding");
    } catch (err) {
      console.error("Signup error:", err);
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-background">
      <Card className="w-full max-w-md bg-card border-border">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center text-foreground">Create an Account</CardTitle>
          <CardDescription className="text-center text-muted">
            Join Second Half to find your mentor or become one
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-4">
            {error && (
              <div role="alert" className="bg-destructive/10 border border-destructive/40 text-destructive px-4 py-3 rounded-lg flex items-start gap-2">
                <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-foreground">I am a...</Label>
              <RadioGroup value={role} onValueChange={(value) => setRole(value as Role)}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="student" id="student" />
                  <Label htmlFor="student" className="font-normal cursor-pointer text-foreground">
                    NC State student-athlete (looking for mentorship)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="mentor" id="mentor" />
                  <Label htmlFor="mentor" className="font-normal cursor-pointer text-foreground">
                    Mentor (former student-athlete)
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading}
                className={inputClass}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground">{isStudent ? "NC State email" : "Email"}</Label>
              <Input
                id="email"
                type="email"
                placeholder={isStudent ? `unityid@${STUDENT_EMAIL_DOMAIN}` : "you@example.com"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                aria-describedby="email-hint"
                className={inputClass}
              />
              <p id="email-hint" className="text-xs text-muted">
                {isStudent
                  ? `Use your @${STUDENT_EMAIL_DOMAIN} address so we can confirm you're an NC State student.`
                  : "Any email works for mentors."}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-foreground">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                disabled={loading}
                className={inputClass}
              />
              <p className="text-xs text-muted">At least 8 characters</p>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating account..." : "Sign Up"}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm">
            <p className="text-muted">
              Already have an account?{" "}
              <Link to="/login" className="text-primary hover:underline font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
