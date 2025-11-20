import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, AlertTriangle, User, LogOut } from "lucide-react";
import routes from "../../routes";
import { Button } from "@/components/ui/button";
import { storage } from "@/lib/storage";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState(storage.getUser());
  const location = useLocation();
  const navigation = routes.filter((route) => route.visible !== false);

  useEffect(() => {
    const handleStorageChange = () => {
      setUser(storage.getUser());
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleLogout = () => {
    storage.setUser(null);
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <header className="glass-card sticky top-0 z-50 border-b border-primary/20">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-smooth">
                <AlertTriangle className="h-6 w-6 text-primary" />
              </div>
              <span className="text-xl font-bold gradient-text hidden sm:block">
                AI Disaster Alert
              </span>
            </Link>
          </div>

          <div className="hidden xl:flex items-center gap-6">
            {navigation.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-smooth ${
                  location.pathname === item.path
                    ? "bg-primary/20 text-primary glow-border"
                    : "text-foreground/80 hover:text-primary hover:bg-primary/10"
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>

          <div className="hidden xl:flex items-center gap-3">
            {user ? (
              <>
                <Link to="/profile">
                  <Button variant="ghost" size="sm" className="gap-2">
                    <User className="h-4 w-4" />
                    {user.name}
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2">
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </>
            ) : (
              <Link to="/login">
                <Button variant="default" size="sm">
                  Login
                </Button>
              </Link>
            )}
          </div>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="xl:hidden p-2 rounded-lg hover:bg-primary/10 transition-smooth"
          >
            {isMenuOpen ? (
              <X className="h-6 w-6 text-foreground" />
            ) : (
              <Menu className="h-6 w-6 text-foreground" />
            )}
          </button>
        </div>

        {isMenuOpen && (
          <div className="xl:hidden py-4 space-y-2">
            {navigation.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMenuOpen(false)}
                className={`block px-4 py-2 text-sm font-medium rounded-lg transition-smooth ${
                  location.pathname === item.path
                    ? "bg-primary/20 text-primary"
                    : "text-foreground/80 hover:text-primary hover:bg-primary/10"
                }`}
              >
                {item.name}
              </Link>
            ))}
            <div className="pt-2 border-t border-border">
              {user ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-4 py-2 text-sm font-medium rounded-lg text-foreground/80 hover:text-primary hover:bg-primary/10"
                  >
                    Profile
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-sm font-medium rounded-lg text-foreground/80 hover:text-primary hover:bg-primary/10"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="block px-4 py-2 text-sm font-medium rounded-lg text-foreground/80 hover:text-primary hover:bg-primary/10"
                >
                  Login
                </Link>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;
