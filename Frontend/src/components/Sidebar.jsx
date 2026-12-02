import { NavLink } from "react-router-dom";
import {
  Home,
  ThumbsUp,
  History,
  Users,
  ListVideo,
  MessageSquare,
  LayoutDashboard,
  Settings,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const primaryItems = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/subscriptions", label: "Subscriptions", icon: Users },
  { to: "/history", label: "History", icon: History },
  { to: "/liked", label: "Liked Videos", icon: ThumbsUp },
  { to: "/playlists", label: "Playlists", icon: ListVideo },
  { to: "/tweets", label: "Community", icon: MessageSquare },
];

const creatorItems = [
  { to: "/dashboard", label: "Creator Studio", icon: LayoutDashboard },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar({ collapsed, mobileOpen, onCloseMobile }) {
  const { isAuthenticated, user } = useAuth();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-4 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
      isActive
        ? "bg-white/15 text-white"
        : "text-zinc-300 hover:bg-white/10 hover:text-white"
    } ${collapsed ? "justify-center px-2" : ""}`;

  const renderLinks = (isMobile = false) => (
    <nav className="flex flex-col gap-1 p-2">
      {primaryItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={isMobile ? onCloseMobile : undefined}
            title={collapsed && !isMobile ? item.label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-4 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-white/15 text-white"
                  : "text-zinc-300 hover:bg-white/10 hover:text-white"
              } ${collapsed && !isMobile ? "justify-center px-2" : ""}`
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            {(!collapsed || isMobile) && <span>{item.label}</span>}
          </NavLink>
        );
      })}

      <div className="my-2 border-t border-white/10" />

      {isAuthenticated &&
        creatorItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={isMobile ? onCloseMobile : undefined}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-4 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-white/15 text-white"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                } ${collapsed && !isMobile ? "justify-center px-2" : ""}`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              {(!collapsed || isMobile) && <span>{item.label}</span>}
            </NavLink>
          );
        })}

      {isAuthenticated && user?.username && (!collapsed || isMobile) && (
        <NavLink
          to={`/c/${user.username}`}
          onClick={isMobile ? onCloseMobile : undefined}
          className={linkClass}
        >
          <img
            src={user.avatar || "https://placehold.co/24x24/27272a/fff?text=U"}
            alt={user.username}
            className="h-5 w-5 shrink-0 rounded-full object-cover"
          />
          <span className="truncate">@{user.username}</span>
        </NavLink>
      )}
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`sticky top-14 hidden h-[calc(100vh-3.5rem)] shrink-0 overflow-y-auto border-r border-white/5 bg-[#0f0f0f] transition-all duration-200 md:block ${
          collapsed ? "w-[72px]" : "w-56"
        }`}
      >
        {renderLinks(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-64 border-r border-white/10 bg-[#0f0f0f] pt-4">
            {renderLinks(true)}
          </aside>
        </div>
      )}
    </>
  );
}
