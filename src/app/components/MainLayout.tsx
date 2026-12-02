import { Outlet, Link, useLocation, useNavigate } from "react-router";
import { Button } from "./ui/button";
import { UserCircle, Home, Users, Briefcase, BookOpen, Inbox, Calendar, GraduationCap, Settings, LogOut, ChevronDown, Trophy } from "lucide-react";
import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { supabase } from "/utils/supabase/client";
import { apiRequest } from "/utils/api";
import { EnhancedGoalsSidebar } from "./onboarding/EnhancedGoalsSidebar";
import { ProfileSettings } from "./ProfileSettings";
import { Logo } from "./Logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

export function MainLayout() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [showProfileSettings, setShowProfileSettings] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { setTheme } = useTheme();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      navigate("/login");
      return;
    }

    setUser(session.user);
    
    // Load user profile to get online status
    try {
      const response = await apiRequest(`/profile/${session.user.id}`, { token: session.access_token });
      
      if (response.ok) {
        const data = await response.json();
        setIsOnline(data.profile.isOnline !== false); // Default to true if not set
        if (["system", "dark", "light"].includes(data.profile.theme)) {
          setTheme(data.profile.theme);
        }
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    }
    
    setLoading(false);
    
    // Redirect to Connect if on MainLayout root
    if (location.pathname === "/") {
      navigate("/connect");
    }
  };

  const handleSignOut = async () => {
    // Set offline before signing out
    await updateOnlineStatus(false);
    await supabase.auth.signOut();
    setUser(null);
    navigate("/");
  };

  const updateOnlineStatus = async (online: boolean) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      await apiRequest("/online-status", { method: "POST", token: session.access_token, body: { isOnline: online } });
    } catch (error) {
      console.error("Error updating online status:", error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted">Loading...</p>
      </div>
    );
  }

  const tabs = [
    { path: "/home", label: "Home", icon: Home },
    { path: "/connect", label: "Connect", icon: Users },
    { path: "/career", label: "Career", icon: Briefcase },
    { path: "/resources", label: "Resources", icon: BookOpen },
    { path: "/faculty", label: "Faculty", icon: GraduationCap },
    { path: "/events", label: "Events", icon: Calendar },
    { path: "/inbox", label: "Inbox", icon: Inbox },
    { path: "/player-cards", label: "Player Cards", icon: Trophy },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Sidebar */}
      <EnhancedGoalsSidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Navigation Bar */}
        <nav className="bg-black border-b border-black sticky top-0 z-40">
          <div className="px-6 py-3">
            <div className="flex items-center justify-between mb-4">
              <Link to="/home" className="flex items-center space-x-3">
                <Logo size={40} theme="dark" />
              </Link>
              
              <div className="flex items-center gap-4">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="gap-2 !text-white/75 hover:!text-white"
                    >
                      <UserCircle className="w-5 h-5" />
                      <span>{user?.user_metadata?.name}</span>
                      <ChevronDown className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="bg-popover border-border">
                    <DropdownMenuLabel className="text-foreground">Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={() => setShowProfileSettings(true)}
                      className="text-foreground cursor-pointer"
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={handleSignOut}
                      className="text-foreground cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 overflow-x-auto">
              {tabs.map((tab) => {
                const isActive = location.pathname === tab.path;
                const Icon = tab.icon;
                return (
                  <Link
                    key={tab.path}
                    to={tab.path}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg font-display text-base uppercase tracking-wider transition-colors whitespace-nowrap ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-white/65 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>

      {/* Profile Settings Modal */}
      <ProfileSettings
        open={showProfileSettings}
        onClose={() => setShowProfileSettings(false)}
        isOnline={isOnline}
        onOnlineStatusChange={setIsOnline}
      />
    </div>
  );
}
