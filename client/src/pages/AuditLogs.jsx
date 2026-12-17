
import { useEffect, useState } from "react";
import {
  FileText,
  Search,
  RefreshCw,
  ShieldCheck,
  Clock,
  User,
} from "lucide-react";
import API from "../services/api";

function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/audit-logs");

      setLogs(
        Array.isArray(response.data)
          ? response.data
          : response.data.logs || []
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load audit logs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = logs.filter((log) => {
    const term = search.toLowerCase();

    const matchesSearch = [
      log.action,
      log.description,
      log.category,
      log.user?.name,
      log.user?.email,
    ].some((value) =>
      String(value || "").toLowerCase().includes(term)
    );

    const matchesCategory =
      categoryFilter === "All" || log.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const categories = [
    "All",
    "Authentication",
    "Event",
    "Alert",
    "Incident",
    "User",
    "System",
  ];

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">ANALYSIS / SYSTEM ACCOUNTABILITY</div>
          <h1>Audit Logs</h1>
          <p>Track user activity and security-related system operations.</p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchLogs}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <FileText size={21} />
          <div className="stat-title">Total Audit Records</div>
          <div className="stat-value">{logs.length}</div>
        </div>

        <div className="stat-card">
          <ShieldCheck size={21} />
          <div className="stat-title">Successful Actions</div>
          <div className="stat-value">
            {logs.filter((log) => log.status === "Success").length}
          </div>
        </div>

        <div className="stat-card">
          <Clock size={21} />
          <div className="stat-title">Recent Activities</div>
          <div className="stat-value">
            {logs.filter((log) => {
              const date = new Date(log.createdAt);
              return Date.now() - date.getTime() < 86400000;
            }).length}
          </div>
        </div>

        <div className="stat-card">
          <User size={21} />
          <div className="stat-title">Unique Users</div>
          <div className="stat-value">
            {new Set(logs.map((log) => log.user?._id).filter(Boolean)).size}
          </div>
        </div>
      </div>

      <section className="panel">
        <div className="event-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              placeholder="Search actions, users, descriptions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </div>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <p className="empty-state">Loading audit records...</p>
        ) : filteredLogs.length === 0 ? (
          <p className="empty-state">No audit records found.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Category</th>
                  <th>User</th>
                  <th>Description</th>
                  <th>IP Address</th>
                  <th>Status</th>
                  <th>Timestamp</th>
                </tr>
              </thead>

              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log._id}>
                    <td><strong>{log.action}</strong></td>
                    <td>{log.category}</td>
                    <td>
                      {log.user?.name || log.user?.email || "System"}
                    </td>
                    <td>{log.description}</td>
                    <td>{log.ipAddress || "Unknown"}</td>
                    <td>
                      <span className={`severity ${log.status === "Success" ? "severity-low" : "severity-critical"}`}>
                        {log.status}
                      </span>
                    </td>
                    <td>
                      {log.createdAt
                        ? new Date(log.createdAt).toLocaleString()
                        : "Unknown"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="audit-note">
        <ShieldCheck size={18} />
        Audit records provide accountability and traceability for system activities.
      </div>
    </div>
  );
}

export default AuditLogs;

