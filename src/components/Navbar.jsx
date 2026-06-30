import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navLinks = [
  { to: "/dashboard",  label: "Home",        icon: "🏠" },
  { to: "/resources",  label: "Resources",   icon: "📚" },
  { to: "/community",  label: "Community",   icon: "💬" },
  { to: "/lostfound",  label: "Lost & Found",icon: "🔍" },
  { to: "/stories",    label: "Stories",     icon: "✍️" },
  { to: "/map",        label: "Map",         icon: "🗺️" },
];

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, userData } = useAuth();

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (err) {
      console.error("Failed to log out", err);
    }
  };

  return (
    <nav className="bg-emerald-700 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link
            to="/dashboard"
            className="text-xl font-bold tracking-tight flex items-center gap-2 hover:opacity-90 transition"
          >
            <span className="text-2xl">🎓</span>
            <span>NIT<span className="text-emerald-300">Hamirpur</span></span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive(link.to)
                    ? "bg-emerald-600 text-white shadow-inner"
                    : "text-emerald-100 hover:bg-emerald-600 hover:text-white"
                }`}
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            ))}
          </div>

          {/* Right Side — Profile Name & Logout */}
          <div className="hidden md:flex items-center gap-4">
            {userData && (
              <span className="text-sm bg-emerald-800 px-3 py-1 rounded-full text-emerald-100 font-medium">
                👋 {userData.name}
              </span>
            )}
            <Link
              to="/admin"
              className="text-emerald-200 hover:text-white text-sm transition"
            >
              ⚙️ Admin
            </Link>
            <button
              onClick={handleLogout}
              className="bg-white text-emerald-700 text-sm font-semibold px-4 py-1.5 rounded-lg hover:bg-emerald-50 transition"
            >
              Logout
            </button>
          </div>


          {/* Mobile Hamburger */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden flex flex-col justify-center gap-1.5 w-8 h-8"
            aria-label="Toggle menu"
          >
            <span
              className={`block w-6 h-0.5 bg-white rounded transition-all duration-300 ${
                menuOpen ? "rotate-45 translate-y-2" : ""
              }`}
            />
            <span
              className={`block w-6 h-0.5 bg-white rounded transition-all duration-300 ${
                menuOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`block w-6 h-0.5 bg-white rounded transition-all duration-300 ${
                menuOpen ? "-rotate-45 -translate-y-2" : ""
              }`}
            />
          </button>

        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ${
          menuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="bg-emerald-800 px-6 py-3 flex flex-col gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition ${
                isActive(link.to)
                  ? "bg-emerald-600 text-white"
                  : "text-emerald-100 hover:bg-emerald-700"
              }`}
            >
              <span>{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          ))}

          <div className="border-t border-emerald-700 mt-2 pt-2 flex justify-between items-center">
            <Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="text-emerald-200 text-sm"
            >
              ⚙️ Admin
            </Link>
            <button
              onClick={handleLogout}
              className="bg-white text-emerald-700 text-sm font-semibold px-4 py-1.5 rounded-lg"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
