
import { useEffect, useState } from "react";
import {
  Shield,
  Activity,
  AlertTriangle,
  ClipboardList,
  RefreshCw,
  Wifi,
  Clock,
  Server,
  CheckCircle,
} from "lucide-react";
import API from "../services/api";

function Dashboard() {
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalAlerts: 0,
    totalIncidents: 0,
    openIncidents: 0,
    criticalAlerts: 0,
    resolvedIncidents: 0,
  });

  const [events, setEvents] = useState([]);
  const [threats, setThreats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [dashboardRes, eventsRes, threatsRes] =
        await Promise.all([
          API.get("/analytics/dashboard"),
          API.get("/analytics/events"),
          API.get("/analytics/threats"),
        ]);

      setStats(dashboardRes.data);

      const eventData = eventsRes.data;
      const threatData = threatsRes.data;

      setEvents(
        Array.isArray(eventData)
          ? eventData
          : eventData.recentEvents || []
      );

      setThreats(
        Array.isArray(threatData)
          ? threatData
          : threatData.recentThreats || []
      );
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data. Please check your connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const statCards = [
    {
      title: "Total Security Events",
      value: stats.totalEvents,
      icon: Activity,
      color: "blue",
    },
    {
      title: "Total Threat Alerts",
      value: stats.totalAlerts,
      icon: AlertTriangle,
      color: "orange",
    },
    {
      title: "Open Incidents",
      value: stats.openIncidents,
      icon: ClipboardList,
      color: "purple",
    },
    {
      title: "Critical Alerts",
      value: stats.criticalAlerts,
      icon: Shield,
      color: "red",
    },
  ];

  const getSeverityClass = (severity) => {
    const value = (severity || "low").toLowerCase();

    if (value === "critical") return "severity-critical";
    if (value === "high") return "severity-high";
    if (value === "medium") return "severity-medium";

    return "severity-low";
  };

  const formatDate = (date) => {
    if (!date) return "Unknown";

    return new Date(date).toLocaleString();
  };

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">SECURITY OPERATIONS CENTER</div>
          <h1>Security Overview</h1>
          <p>Monitor your organization's security posture.</p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchDashboard}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="connection-status">
        <span className="status-dot"></span>
        <Wifi size={15} />
        Backend connection
        <span className="connection-label">
          {error ? "Connection issue" : loading ? "Connecting..." : "Connected"}
        </span>
      </div>

      {error && (
        <div className="error-banner">
          {error}
        </div>
      )}

      <div className="stats-grid">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="stat-card" key={card.title}>
              <div className={`stat-icon ${card.color}`}>
                <Icon size={21} />
              </div>

              <div className="stat-title">{card.title}</div>

              <div className="stat-value">
                {loading ? "--" : card.value ?? 0}
              </div>

              <div className="stat-footer">
                <span>Live database statistics</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Recent Security Events</h2>
              <p>Latest activity detected by the system</p>
            </div>
            <Activity size={20} />
          </div>

          {loading ? (
            <p className="empty-state">Loading events...</p>
          ) : events.length === 0 ? (
            <p className="empty-state">No security events found.</p>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Source IP</th>
                    <th>Severity</th>
                    <th>Time</th>
                  </tr>
                </thead>

                <tbody>
                  {events.slice(0, 6).map((event) => (
                    <tr key={event._id}>
                      <td>
                        {event.eventType || event.title || "Security Event"}
                      </td>
                      <td>{event.sourceIP || event.source || "Unknown"}</td>
                      <td>
                        <span className={`severity ${getSeverityClass(event.severity)}`}>
                          {event.severity || "Low"}
                        </span>
                      </td>
                      <td>{formatDate(event.createdAt || event.timestamp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Recent Threat Alerts</h2>
              <p>Potential security threats</p>
            </div>
            <AlertTriangle size={20} />
          </div>

          {loading ? (
            <p className="empty-state">Loading alerts...</p>
          ) : threats.length === 0 ? (
            <p className="empty-state">No threat alerts found.</p>
          ) : (
            <div className="threat-list">
              {threats.slice(0, 6).map((threat) => (
                <div className="threat-item" key={threat._id}>
                  <div className="threat-indicator">
                    <AlertTriangle size={17} />
                  </div>

                  <div className="threat-details">
                    <strong>{threat.title || "Security Alert"}</strong>
                    <span>{threat.sourceIP || "Unknown source"}</span>
                    <small>
                      <Clock size={12} />
                      {formatDate(threat.createdAt)}
                    </small>
                  </div>

                  <span className={`severity ${getSeverityClass(threat.severity)}`}>
                    {threat.severity || "Low"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="bottom-summary">
        <div>
          <Server size={19} />
          <span>CyberWatch Monitoring System</span>
        </div>
        <div>
          <CheckCircle size={17} />
          <span>{stats.resolvedIncidents ?? 0} resolved incidents</span>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
