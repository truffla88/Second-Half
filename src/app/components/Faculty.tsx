import { useEffect, useState } from "react";
import { supabase } from "/utils/supabase/client";
import { apiRequest } from "/utils/api";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { 
  Search, GraduationCap, Briefcase, MapPin, Users, Zap, 
  Heart, MessageCircle, BookOpen, Award, Check
} from "lucide-react";
import { toast } from "sonner";

interface FacultyProfile {
  id: string;
  name: string;
  email: string;
  userType: string;
  department?: string;
  university?: string;
  expertise?: string[];
  location?: string;
  bio?: string;
  whyConnect?: string;
  officeHours?: string;
  researchAreas?: string[];
}

export function Faculty() {
  const [facultyList, setFacultyList] = useState<FacultyProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("all");
  const [savedFaculty, setSavedFaculty] = useState<string[]>([]);
  const [connectedFaculty, setConnectedFaculty] = useState<string[]>([]);

  useEffect(() => {
    loadFacultyData();
  }, []);

  const loadFacultyData = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Search for faculty/staff users
      const response = await apiRequest("/search", { method: "POST", token: session.access_token, body: {
            searchTerm: "",
            filterSport: "all",
            filterExpertise: "all",
          } });

      if (response.ok) {
        const data = await response.json();
        // Filter for Faculty/Staff only
        const faculty = data.results.filter((profile: FacultyProfile) => 
          profile.userType === "Faculty/Staff"
        );
        setFacultyList(faculty);
      }

      // Load saved and connected faculty
      await loadSavedFaculty();
      await loadConnectedFaculty();
    } catch (error) {
      console.error("Error loading faculty data:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadSavedFaculty = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const response = await apiRequest("/saved", { token: session.access_token });

      if (response.ok) {
        const data = await response.json();
        setSavedFaculty(data.saved.map((u: FacultyProfile) => u.id));
      }
    } catch (error) {
      console.error("Error loading saved faculty:", error);
    }
  };

  const loadConnectedFaculty = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const response = await apiRequest("/connections", { token: session.access_token });

      if (response.ok) {
        const data = await response.json();
        setConnectedFaculty(data.connections.map((u: FacultyProfile) => u.id));
      }
    } catch (error) {
      console.error("Error loading connected faculty:", error);
    }
  };

  const handleConnect = async (facultyId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const response = await apiRequest("/connect", { method: "POST", token: session.access_token, body: { targetUserId: facultyId } });

      if (response.ok) {
        setConnectedFaculty([...connectedFaculty, facultyId]);
        toast.success("Connection request sent!");
      }
    } catch (error) {
      console.error("Error connecting:", error);
      toast.error("Failed to connect. Please try again.");
    }
  };

  const handleSave = async (facultyId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      const response = await apiRequest("/save", { method: "POST", token: session.access_token, body: { targetUserId: facultyId } });

      if (response.ok) {
        const data = await response.json();
        if (data.saved) {
          setSavedFaculty([...savedFaculty, facultyId]);
          toast.success("Saved for later!");
        } else {
          setSavedFaculty(savedFaculty.filter(id => id !== facultyId));
          toast.success("Removed from saved");
        }
      }
    } catch (error) {
      console.error("Error saving:", error);
      toast.error("Failed to save. Please try again.");
    }
  };

  const filteredFaculty = facultyList.filter((faculty) => {
    const matchesSearch = searchTerm === "" || 
      faculty.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faculty.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faculty.expertise?.some(e => e.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesDepartment = filterDepartment === "all" || 
      faculty.department === filterDepartment;

    return matchesSearch && matchesDepartment;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2 flex items-center gap-3">
            <GraduationCap className="w-8 h-8 text-primary" />
            Faculty & Staff
          </h1>
          <p className="text-lg text-muted">
            Connect with faculty members and staff for academic guidance and career advice
          </p>
        </div>

        {/* Search and Filters */}
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />
                <Input
                  placeholder="Search by name, department, or expertise..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-card-raised border-border text-foreground placeholder:text-muted"
                />
              </div>

              <Select value={filterDepartment} onValueChange={setFilterDepartment}>
                <SelectTrigger className="bg-card-raised border-border text-foreground">
                  <SelectValue placeholder="Filter by department" />
                </SelectTrigger>
                <SelectContent className="bg-card-raised border-border">
                  <SelectItem value="all" className="text-foreground">All Departments</SelectItem>
                  <SelectItem value="Athletics" className="text-foreground">Athletics</SelectItem>
                  <SelectItem value="Academic Support" className="text-foreground">Academic Support</SelectItem>
                  <SelectItem value="Career Services" className="text-foreground">Career Services</SelectItem>
                  <SelectItem value="Counseling" className="text-foreground">Counseling</SelectItem>
                  <SelectItem value="Business" className="text-foreground">Business</SelectItem>
                  <SelectItem value="Engineering" className="text-foreground">Engineering</SelectItem>
                  <SelectItem value="Liberal Arts" className="text-foreground">Liberal Arts</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Faculty List */}
        <div className="space-y-4">
          {filteredFaculty.length === 0 ? (
            <Card className="bg-card border-border">
              <CardContent className="py-12 text-center">
                <Users className="w-12 h-12 text-muted mx-auto mb-4" />
                <p className="text-muted text-lg">No faculty members found</p>
                <p className="text-muted text-sm mt-2">
                  Try adjusting your search filters
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredFaculty.map((faculty) => {
              const isConnected = connectedFaculty.includes(faculty.id);
              const isSaved = savedFaculty.includes(faculty.id);

              return (
                <Card key={faculty.id} className="bg-card border-border hover:border-primary transition-all duration-200 hover:shadow-lg hover:shadow-blue-600/10">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row gap-6">
                      {/* Profile Image */}
                      <div className="flex-shrink-0">
                        <div className="w-20 h-20 bg-gradient-to-br from-green-600 to-green-800 rounded-full flex items-center justify-center ring-2 ring-green-500/30">
                          <span className="text-white text-2xl font-bold">
                            {faculty.name.charAt(0)}
                          </span>
                        </div>
                      </div>

                      {/* Profile Info */}
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="text-xl font-bold text-foreground mb-1">{faculty.name}</h3>
                            {faculty.department && (
                              <Badge variant="secondary" className="bg-green-900 text-green-200">
                                {faculty.department}
                              </Badge>
                            )}
                          </div>
                        </div>

                        {/* Why Connect */}
                        {faculty.whyConnect && (
                          <div className="mb-4 p-3 bg-green-900/20 border border-green-700/30 rounded-lg">
                            <p className="text-sm text-green-200 italic">"{faculty.whyConnect}"</p>
                          </div>
                        )}

                        {faculty.bio && (
                          <p className="text-muted mb-4">{faculty.bio}</p>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                          {faculty.university && (
                            <div className="flex items-center gap-2 text-foreground/80">
                              <GraduationCap className="w-4 h-4 text-success" />
                              <span className="text-sm">{faculty.university}</span>
                            </div>
                          )}
                          {faculty.location && (
                            <div className="flex items-center gap-2 text-foreground/80">
                              <MapPin className="w-4 h-4 text-success" />
                              <span className="text-sm">{faculty.location}</span>
                            </div>
                          )}
                          {faculty.officeHours && (
                            <div className="flex items-center gap-2 text-foreground/80">
                              <Award className="w-4 h-4 text-success" />
                              <span className="text-sm">Office Hours: {faculty.officeHours}</span>
                            </div>
                          )}
                        </div>

                        {faculty.expertise && faculty.expertise.length > 0 && (
                          <div className="mb-4">
                            <p className="text-xs text-muted mb-2">Areas of Expertise</p>
                            <div className="flex flex-wrap gap-2">
                              {faculty.expertise.map((skill) => (
                                <Badge key={skill} variant="outline" className="border-border text-foreground/80">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {faculty.researchAreas && faculty.researchAreas.length > 0 && (
                          <div className="mb-4">
                            <p className="text-xs text-muted mb-2">Research Areas</p>
                            <div className="flex flex-wrap gap-2">
                              {faculty.researchAreas.map((area) => (
                                <Badge key={area} variant="outline" className="border-green-700 text-green-300">
                                  <BookOpen className="w-3 h-3 mr-1" />
                                  {area}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* One-click actions */}
                        <div className="flex gap-3 flex-wrap">
                          {isConnected ? (
                            <>
                              <Button size="sm" variant="success" disabled>
                                <Check className="w-4 h-4 mr-2" />
                                Connected
                              </Button>
                              <Button size="sm" className="bg-primary hover:bg-primary/90">
                                <MessageCircle className="w-4 h-4 mr-2" />
                                Message
                              </Button>
                            </>
                          ) : (
                            <Button 
                              size="sm" 
                              className="bg-primary hover:bg-primary/90"
                              onClick={() => handleConnect(faculty.id)}
                            >
                              <Zap className="w-4 h-4 mr-2" />
                              Connect
                            </Button>
                          )}
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className={`border-border hover:bg-card-raised ${
                              isSaved ? 'text-pink-400 border-pink-600' : 'text-foreground/80'
                            }`}
                            onClick={() => handleSave(faculty.id)}
                          >
                            <Heart className={`w-4 h-4 mr-2 ${isSaved ? 'fill-current' : ''}`} />
                            {isSaved ? 'Saved' : 'Save'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
