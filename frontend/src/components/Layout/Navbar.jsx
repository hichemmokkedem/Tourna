import { useState, useEffect, useRef } from "react";
import logo from "../../assets/2.png";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Sun, Moon, LogOut, User, ChevronDown } from "lucide-react";

function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // â”€â”€ Dark Mode State & Sync â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
      root.style.colorScheme = "dark";
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      root.style.colorScheme = "light";
      localStorage.setItem("theme", "light");
    }
    window.dispatchEvent(new Event("themechange"));
  }, [darkMode]);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="sticky top-0 z-[9999] bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50 transition-colors duration-300">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3">
        
        {/* LOGO */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
          <img 
            src={logo} 
            alt="Tourna Logo" 
            className="h-14 w-auto object-contain transition-all duration-300 dark:[filter:invert(1)_hue-rotate(180deg)]" 
          />
        </div>

        {/* NAVIGATION LINKS */}
        <ul className="hidden lg:flex items-center gap-1 text-sm">
          {[
            { to: "/", label: "Accueil", end: true },
            { to: "/vehicules", label: "VÃ©los" },
            { to: "/stations", label: "Stations" },
            { to: "/abonnements", label: "Abonnements" },
            { to: "/a-propos", label: "Ã€ propos" },
            { to: "/contacts", label: "Contacts" },
            { to: "/faq", label: "FAQ" },
          ].map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative rounded-full px-4 py-2 font-medium transition-all duration-200 
                  ${
                    isActive
                      ? "bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-semibold"
                      : "text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-900/50"
                  }`
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* ACTIONS & PROFILE */}
        <div className="flex items-center gap-4">
          
          {/* THEME TOGGLE */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-all duration-300"
            aria-label="Toggle dark mode"
          >
            {darkMode ? (
              <Sun className="h-5 w-5 text-amber-500 animate-spin-slow" />
            ) : (
              <Moon className="h-5 w-5 text-indigo-500" />
            )}
          </button>

          {/* USER ACTIONS */}
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-all duration-250"
              >
                <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-sm shadow-sm shadow-emerald-500/20">
                  {user.full_name ? user.full_name.charAt(0).toUpperCase() : "U"}
                </div>
                <span className="hidden sm:inline text-sm font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[120px]">
                  {user.full_name}
                </span>
                <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {/* DROPDOWN MENU */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2.5 w-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-2xl p-2 z-[10000] animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3 py-2.5 border-b border-slate-100 dark:border-slate-800 mb-1">
                    <p className="text-xs text-slate-400 font-medium">ConnectÃ© en tant que</p>
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-250 truncate">{user.email}</p>
                  </div>

                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      navigate("/mon-compte");
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl transition duration-150 text-left font-medium"
                  >
                    <User className="h-4.5 w-4.5 text-slate-400" />
                    Mon Compte
                  </button>

                  <button
                    onClick={async () => {
                      setDropdownOpen(false);
                      await logout();
                      navigate("/");
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-650 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition duration-150 text-left font-medium"
                  >
                    <LogOut className="h-4.5 w-4.5" />
                    DÃ©connexion
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              className="rounded-full bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 text-sm font-bold shadow-md shadow-emerald-500/10 hover:shadow-lg hover:shadow-emerald-500/20 transition-all duration-200"
              onClick={() => navigate("/login")}
            >
              Connexion
            </button>
          )}

        </div>

      </div>
    </nav>
  );
}

export default Navbar;
