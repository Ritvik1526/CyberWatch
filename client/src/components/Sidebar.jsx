
import {
  Shield,
  LayoutDashboard,
  Activity,
  AlertTriangle,
  ClipboardList,
  BarChart3,
  FileText,
  Settings,
  LogOut,
  ChevronRight,
} from "lucide-react";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", icon: LayoutDashboard, path: "/" },
    ],
  },
  {
    title: "MONITORING",
    items: [
      { label: "Security Events", icon: Activity, path: "/events" },
      { label: "Threat Alerts", icon: AlertTriangle, path: "/alerts" },
      { label: "Incidents", icon: ClipboardList, path: "/incidents" },
    ],
  },
  {
    title: "ANALYSIS",
    items: [
      { label: "Analytics", icon: BarChart3, path: "/analytics" },
      { label: "Audit Logs", icon: FileText, path: "/audit-logs" },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      { label: "Settings", icon: Settings, path: "/settings" },
    ],
  },
];

function Sidebar({ activePage = "/", onNavigate, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Shield size={23} />
        </div>

        <div className="brand-text">
          <h2>CyberWatch</h2>
          <span>SECURITY PLATFORM</span>
        </div>
      </div>

      <div className="workspace">
        <div className="workspace-avatar">CW</div>
        <div className="workspace-info">
          <strong>Security Team</strong>
          <span>Organization workspace</span>
        </div>
        <ChevronRight size={15} />
      </div>

      <nav className="sidebar-navigation">
        {navigation.map((section) => (
          <div className="nav-section" key={section.title}>
            <div className="nav-section-title">
              {section.title}
            </div>

            {section.items.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.path;

              return (
                <button
                  key={item.path}
                  className={`nav-item ${active ? "active" : ""}`}
                  onClick={() => onNavigate(item.path)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                  {active && <div className="active-indicator" />}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="system-status">
          <span className="status-dot" />
          <div>
            <strong>System Operational</strong>
            <small>Monitoring active</small>
          </div>
        </div>

        <button className="logout-button" onClick={onLogout}>
          <LogOut size={17} />
          <span>Sign out</span>
        </button>

        <div className="sidebar-version">
          CYBERWATCH v1.0.0
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
