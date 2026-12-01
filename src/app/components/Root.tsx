import { Outlet, Link, useNavigate } from "react-router";
import { Button } from "./ui/button";
import { Menu, X, UserCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "/utils/supabase/client";
import secondHalfLogo from "../../imports/second-half-logo-1.png";
import { Logo } from "./Logo";

export function Root() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    navigate("/");
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-navy">
      {/* Navigation */}
      <nav className="bg-brand-navy/95 backdrop-blur border-b border-brand-line sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center">
              <Link to="/" className="flex items-center space-x-3">
                <Logo size={40} theme="dark" />
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-gray-300 hover:text-blue-400 font-medium">
                Home
              </Link>
              <Link to="/about" className="text-gray-300 hover:text-blue-400 font-medium">
                About Us
              </Link>
              {user ? (
                <>
                  <Link to="/dashboard" className="text-gray-300 hover:text-blue-400 font-medium">
                    Dashboard
                  </Link>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <UserCircle className="w-5 h-5 text-gray-400" />
                      <span className="text-sm text-gray-300">{user.user_metadata?.name}</span>
                    </div>
                    <Button onClick={handleSignOut} variant="outline" size="sm" className="border-gray-700 text-gray-300 hover:bg-gray-800">
                      Sign Out
                    </Button>
                  </div>
                </>
              ) : (
                <div className="flex items-center space-x-4">
                  <Link to="/login">
                    <Button variant="ghost" className="text-gray-300 hover:text-white hover:bg-gray-800">Log In</Button>
                  </Link>
                  <Link to="/signup">
                    <Button className="!border-brand-blue !bg-brand-blue !text-brand-navy font-extrabold">Get Started</Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-brand-line bg-brand-navy">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link
                to="/"
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:bg-gray-800"
                onClick={() => setMobileMenuOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/about"
                className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:bg-gray-800"
                onClick={() => setMobileMenuOpen(false)}
              >
                About Us
              </Link>
              {user ? (
                <>
                  <Link
                    to="/dashboard"
                    className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:bg-gray-800"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  <div className="px-3 py-2">
                    <div className="flex items-center space-x-2 mb-2">
                      <UserCircle className="w-5 h-5 text-gray-400" />
                      <span className="text-sm text-gray-300">{user.user_metadata?.name}</span>
                    </div>
                    <Button onClick={handleSignOut} variant="outline" size="sm" className="w-full border-gray-700 text-gray-300 hover:bg-gray-800">
                      Sign Out
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="block px-3 py-2 rounded-md text-base font-medium text-gray-300 hover:bg-gray-800"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Log In
                  </Link>
                  <Link
                    to="/signup"
                    className="block px-3 py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Button className="w-full !border-brand-blue !bg-brand-blue !text-brand-navy font-extrabold">Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-[var(--brand-navy-deep)] text-white py-12 border-t border-brand-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <img src={secondHalfLogo} alt="Second Half" className="h-8 opacity-80" />
              </div>
              <p className="text-gray-400 text-sm">
                Connecting student-athletes with mentors who understand the journey.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4 text-white">Quick Links</h3>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link to="/" className="hover:text-blue-400">Home</Link></li>
                <li><Link to="/about" className="hover:text-blue-400">About Us</Link></li>
                <li><Link to="/signup" className="hover:text-blue-400">Get Started</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4 text-white">Support</h3>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li>Mental Health Resources</li>
                <li>Career Guidance</li>
                <li>Life After Sports</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
            <p>&copy; 2026 Second Half. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
