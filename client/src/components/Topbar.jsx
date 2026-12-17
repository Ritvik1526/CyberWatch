
import {
  Search,
  Bell,
  ChevronDown,
  Menu,
  Command,
} from "lucide-react";

function Topbar({ user, onMenuClick }) {
  const displayName = user?.name || "Security Analyst";
  const initials = displayName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="mobile-menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={21} />
        </button>

        <div className="breadcrumb">
          <span>CyberWatch</span>
          <span className="breadcrumb-divider">/</span>
          <strong>Security Operations</strong>
        </div>
      </div>

      <div className="topbar-right">
        <div className="global-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search anything..."
            aria-label="Search"
          />
          <span className="search-shortcut">
            <Command size={11} /> K
          </span>
        </div>

        <button
          className="notification-button"
          aria-label="Notifications"
        >
          <Bell size={19} />
          <span className="notification-dot" />
        </button>

        <div className="topbar-divider" />

        <button className="profile-button">
          <div className="profile-avatar">{initials}</div>

          <div className="profile-info">
            <strong>{displayName}</strong>
            <span>{user?.role || "Analyst"}</span>
          </div>

          <ChevronDown size={15} />
        </button>
      </div>
    </header>
  );
}

export default Topbar;
