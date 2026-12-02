import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Menu,
  Play,
  Search,
  Video,
  LogOut,
  User,
  LayoutDashboard,
  Settings,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar({ onToggleSidebar, onOpenUpload }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : "/");
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-white/10 bg-[#0f0f0f]/95 px-4 backdrop-blur">
      {/* Left: Hamburger + Brand */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation"
          className="rounded-full p-2 text-zinc-200 transition hover:bg-white/10"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-7 w-9 items-center justify-center rounded-lg bg-red-600 text-white shadow-sm">
            <Play className="h-4 w-4 fill-current" />
          </span>
          <span className="hidden text-lg font-bold tracking-tight text-white sm:inline">
            StreamTube
          </span>
        </Link>
      </div>

      {/* Center: Search */}
      <form
        onSubmit={handleSearch}
        className="flex max-w-xl flex-1 items-center"
      >
        <div className="relative flex flex-1 items-center">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search videos..."
            className="h-10 w-full rounded-l-full border border-white/15 bg-[#121212] pl-4 pr-9 text-sm text-white placeholder-zinc-400 focus:border-blue-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                navigate("/");
              }}
              aria-label="Clear search"
              className="absolute right-2 rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <button
          type="submit"
          aria-label="Search"
          className="flex h-10 items-center justify-center rounded-r-full border border-l-0 border-white/15 bg-white/10 px-5 text-zinc-200 transition hover:bg-white/15"
        >
          <Search className="h-4 w-4" />
        </button>
      </form>

      {/* Right: Upload + User */}
      <div className="flex items-center gap-2">
        {isAuthenticated ? (
          <>
            <button
              type="button"
              onClick={onOpenUpload}
              className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/20"
            >
              <Video className="h-4 w-4 text-red-500" />
              <span className="hidden sm:inline">Create</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center rounded-full p-0.5 ring-1 ring-white/20 transition hover:ring-white/40"
              >
                <img
                  src={user?.avatar || "https://placehold.co/40x40/27272a/fff?text=U"}
                  alt={user?.fullName || "User"}
                  className="h-8 w-8 rounded-full object-cover"
                />
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-xl border border-white/10 bg-[#212121] py-2 shadow-2xl">
                    <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
                      <img
                        src={user?.avatar || "https://placehold.co/40x40/27272a/fff?text=U"}
                        alt={user?.fullName}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {user?.fullName}
                        </p>
                        <p className="truncate text-xs text-zinc-400">
                          @{user?.username}
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/c/${user?.username}`}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-zinc-200 hover:bg-white/10"
                    >
                      <User className="h-4 w-4" />
                      Your Channel
                    </Link>
                    <Link
                      to="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-zinc-200 hover:bg-white/10"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Creator Studio
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-zinc-200 hover:bg-white/10"
                    >
                      <Settings className="h-4 w-4" />
                      Settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 border-t border-white/10 px-4 py-2.5 text-left text-sm text-red-400 hover:bg-white/10"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </>
        ) : (
          <Link
            to="/login"
            className="flex items-center gap-2 rounded-full border border-blue-500/40 px-3.5 py-1.5 text-sm font-medium text-blue-400 transition hover:bg-blue-500/10"
          >
            <User className="h-4 w-4" />
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
