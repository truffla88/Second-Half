import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { AlertCircle, Search, ChevronDown, GraduationCap, X } from "lucide-react";
import { supabase } from "/utils/supabase/client";
import { friendlyError } from "/utils/errors";
import secondHalfLogo from "../../imports/second-half-logo-1.png";

const UNIVERSITIES = [
  { id: "ncsu", name: "NC State University", short: "NC State", domain: "ncsu.edu", color: "#CC0000" },
  { id: "unc", name: "University of North Carolina", short: "UNC", domain: "unc.edu", color: "#4B9CD3" },
  { id: "duke", name: "Duke University", short: "Duke", domain: "duke.edu", color: "#003087" },
  { id: "michigan", name: "University of Michigan", short: "Michigan", domain: "umich.edu", color: "#FFCB05" },
  { id: "ohio-state", name: "Ohio State University", short: "Ohio State", domain: "osu.edu", color: "#BB0000" },
  { id: "usc", name: "University of Southern California", short: "USC", domain: "usc.edu", color: "#990000" },
  { id: "ucla", name: "UCLA", short: "UCLA", domain: "ucla.edu", color: "#2774AE" },
  { id: "stanford", name: "Stanford University", short: "Stanford", domain: "stanford.edu", color: "#8C1515" },
  { id: "texas", name: "University of Texas", short: "UT Austin", domain: "utexas.edu", color: "#BF5700" },
  { id: "florida", name: "University of Florida", short: "UF", domain: "ufl.edu", color: "#0021A5" },
  { id: "georgia", name: "University of Georgia", short: "UGA", domain: "uga.edu", color: "#BA0C2F" },
  { id: "alabama", name: "University of Alabama", short: "Alabama", domain: "ua.edu", color: "#9E1B32" },
  { id: "penn-state", name: "Penn State University", short: "Penn State", domain: "psu.edu", color: "#1E407C" },
  { id: "notre-dame", name: "University of Notre Dame", short: "Notre Dame", domain: "nd.edu", color: "#0C2340" },
  { id: "lsu", name: "Louisiana State University", short: "LSU", domain: "lsu.edu", color: "#461D7C" },
  { id: "clemson", name: "Clemson University", short: "Clemson", domain: "clemson.edu", color: "#F56600" },
  { id: "oregon", name: "University of Oregon", short: "Oregon", domain: "uoregon.edu", color: "#154733" },
  { id: "virginia", name: "University of Virginia", short: "UVA", domain: "virginia.edu", color: "#232D4B" },
  { id: "kentucky", name: "University of Kentucky", short: "Kentucky", domain: "uky.edu", color: "#0033A0" },
  { id: "kansas", name: "University of Kansas", short: "Kansas", domain: "ku.edu", color: "#0051A5" },
  { id: "arizona", name: "University of Arizona", short: "Arizona", domain: "arizona.edu", color: "#CC0033" },
  { id: "colorado", name: "University of Colorado", short: "Colorado", domain: "colorado.edu", color: "#CFB87C" },
  { id: "washington", name: "University of Washington", short: "UW", domain: "uw.edu", color: "#4B2E83" },
  { id: "maryland", name: "University of Maryland", short: "Maryland", domain: "umd.edu", color: "#E03A3E" },
  { id: "northwestern", name: "Northwestern University", short: "Northwestern", domain: "northwestern.edu", color: "#4E2A84" },
  { id: "vanderbilt", name: "Vanderbilt University", short: "Vanderbilt", domain: "vanderbilt.edu", color: "#866D4B" },
];

interface University {
  id: string;
  name: string;
  short: string;
  domain: string;
  color: string;
}

function UniversityInitials({ university, size = 32 }: { university: University; size?: number }) {
  return (
    <div
      className="rounded-lg flex items-center justify-center font-bold text-white flex-shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: university.color,
        fontSize: size * 0.3,
      }}
    >
      {university.short.slice(0, 2).toUpperCase()}
    </div>
  );
}

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [universitySearch, setUniversitySearch] = useState("");
  const [selectedUniversity, setSelectedUniversity] = useState<University | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const filteredUniversities = universitySearch.trim()
    ? UNIVERSITIES.filter(
        (u) =>
          u.name.toLowerCase().includes(universitySearch.toLowerCase()) ||
          u.short.toLowerCase().includes(universitySearch.toLowerCase()) ||
          u.domain.toLowerCase().includes(universitySearch.toLowerCase())
      )
    : UNIVERSITIES.slice(0, 8);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleUniversitySelect = (university: University) => {
    setSelectedUniversity(university);
    setUniversitySearch("");
    setShowDropdown(false);
  };

  // University single sign-on isn't set up yet, so a chosen school leads to
  // email sign-in with that school's address.
  const handleUniversityContinue = () => {
    if (!selectedUniversity) return;
    setError("");
    setShowEmailForm(true);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        setError(friendlyError(error));
        setLoading(false);
        return;
      }

      if (data.session) {
        navigate("/connect");
      }
    } catch (err) {
      setError(friendlyError(err));
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-brand-navy px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        {/* Logo */}
        <div className="flex justify-center mb-2">
          <img src={secondHalfLogo} alt="Second Half" className="h-14 drop-shadow-lg" />
        </div>

        <Card className="border-border bg-card shadow-xl">
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-2xl font-bold text-center text-foreground">Sign In</CardTitle>
            <CardDescription className="text-center text-muted">
              Use your university account for instant access
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {error && (
              <div className="bg-destructive/20 border border-destructive/40 text-destructive px-4 py-3 rounded-lg flex items-start gap-2">
                <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* University SSO section */}
            {!showEmailForm && (
              <div className="space-y-3">
                <Label className="text-foreground/80 text-sm flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-primary" />
                  Select your university
                </Label>

                {/* Selected university display or search trigger */}
                <div className="relative" ref={dropdownRef}>
                  {selectedUniversity && !showDropdown ? (
                    <div className="flex items-center gap-3 bg-card-raised border border-primary rounded-lg px-3 py-3">
                      <UniversityInitials university={selectedUniversity} size={36} />
                      <div className="flex-1 min-w-0">
                        <p className="text-foreground font-medium text-sm truncate">{selectedUniversity.name}</p>
                        <p className="text-muted text-xs">{selectedUniversity.domain}</p>
                      </div>
                      <button
                        onClick={() => { setSelectedUniversity(null); setShowDropdown(true); }}
                        className="text-muted hover:text-foreground transition-colors flex-shrink-0"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Search for your university..."
                        value={universitySearch}
                        onChange={(e) => { setUniversitySearch(e.target.value); setShowDropdown(true); }}
                        onFocus={() => setShowDropdown(true)}
                        className="w-full bg-card-raised border border-border rounded-lg pl-9 pr-4 py-3 text-foreground placeholder:text-muted text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-blue-600/30 transition-colors"
                      />
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
                    </div>
                  )}

                  {/* Dropdown list */}
                  {showDropdown && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-card-raised border border-border rounded-lg shadow-2xl z-50 overflow-hidden max-h-64 overflow-y-auto">
                      {filteredUniversities.length === 0 ? (
                        <div className="px-4 py-6 text-center text-muted text-sm">
                          No universities found
                        </div>
                      ) : (
                        <>
                          {!universitySearch && (
                            <div className="px-3 py-2 text-xs text-muted font-medium uppercase tracking-wider border-b border-border">
                              Popular Universities
                            </div>
                          )}
                          {filteredUniversities.map((uni) => (
                            <button
                              key={uni.id}
                              onClick={() => handleUniversitySelect(uni)}
                              className="w-full flex items-center gap-3 px-3 py-3 hover:bg-card-raised/60 transition-colors text-left"
                            >
                              <UniversityInitials university={uni} size={32} />
                              <div className="flex-1 min-w-0">
                                <p className="text-foreground text-sm font-medium truncate">{uni.name}</p>
                                <p className="text-muted text-xs">{uni.domain}</p>
                              </div>
                            </button>
                          ))}
                        </>
                      )}
                    </div>
                  )}
                </div>

                <Button
                  onClick={handleUniversityContinue}
                  disabled={!selectedUniversity}
                  className="w-full h-11"
                >
                  {selectedUniversity ? `Continue with ${selectedUniversity.short} email` : "Continue with University Account"}
                </Button>

                <div className="relative flex items-center gap-3">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-xs text-muted flex-shrink-0">or</span>
                  <div className="flex-1 h-px bg-border" />
                </div>

                <button
                  onClick={() => setShowEmailForm(true)}
                  className="w-full text-sm text-muted hover:text-foreground py-2 rounded-lg border border-border hover:border-border transition-colors"
                >
                  Sign in with email & password
                </button>
              </div>
            )}

            {/* Email / password form */}
            {showEmailForm && (
              <div className="space-y-4">
                <button
                  onClick={() => { setShowEmailForm(false); setError(""); }}
                  className="flex items-center gap-1.5 text-sm text-primary hover:text-primary transition-colors mb-1"
                >
                  <ChevronDown className="h-4 w-4 rotate-90" />
                  Back to university sign-in
                </button>

                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-foreground/80">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder={selectedUniversity ? `you@${selectedUniversity.domain}` : "you@example.com"}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={loading}
                      className="bg-card-raised border-border text-foreground placeholder:text-muted"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-foreground/80">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={loading}
                      className="bg-card-raised border-border text-foreground placeholder:text-muted"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90 h-11"
                    disabled={loading}
                  >
                    {loading ? "Signing in..." : "Sign In"}
                  </Button>
                </form>
              </div>
            )}

            <div className="text-center text-sm pt-1">
              <p className="text-muted">
                {"Don't have an account? "}
                <Link to="/signup" className="text-primary hover:underline font-medium">
                  Sign up
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-white/60 px-4">
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}
