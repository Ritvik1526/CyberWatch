
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Search,
  RefreshCw,
  Eye,
  X,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import API from "../services/api";

function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/alerts");
      setAlerts(
        Array.isArray(response.data)
          ? response.data
          : response.data.alerts || []
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load threat alerts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      setActionLoading(true);
      await API.put(`/alerts/${id}`, { status });
      setSelectedAlert(null);
      await fetchAlerts();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update alert.");
    } finally {
      setActionLoading(false);
    }
  };

  const convertToIncident = async (id) => {
    try {
      setActionLoading(true);

      await API.post(`/alerts/${id}/convert`);

      setSelectedAlert(null);
      await fetchAlerts();
      setError("");
      window.alert("Alert successfully converted into an incident.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to convert alert into an incident.");
    } finally {
      setActionLoading(false);
    }
  };

  const getSeverityClass = (severity) =>
    `severity-${(severity || "low").toLowerCase()}`;

  const filteredAlerts = alerts.filter((alert) => {
    const term = search.toLowerCase();

    const matchesSearch = [
      alert.title,
      alert.description,
      alert.sourceIP,
      alert.alertType,
    ].some((value) => String(value || "").toLowerCase().includes(term));

    const matchesSeverity =
      severityFilter === "All" || alert.severity === severityFilter;

    const matchesStatus =
      statusFilter === "All" || alert.status === statusFilter;

    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const counts = {
    total: alerts.length,
    critical: alerts.filter((a) => a.severity === "Critical").length,
    new: alerts.filter((a) => a.status === "New").length,
    resolved: alerts.filter((a) => a.status === "Resolved").length,
  };

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">MONITORING / THREAT INTELLIGENCE</div>
          <h1>Threat Alerts</h1>
          <p>Identify, prioritize and respond to security threats.</p>
        </div>

        <button className="refresh-button" onClick={fetchAlerts} disabled={loading}>
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <AlertTriangle size={21} />
          <div className="stat-title">Total Alerts</div>
          <div className="stat-value">{counts.total}</div>
        </div>

        <div className="stat-card">
          <AlertTriangle size={21} />
          <div className="stat-title">Critical Alerts</div>
          <div className="stat-value">{counts.critical}</div>
        </div>

        <div className="stat-card">
          <Eye size={21} />
          <div className="stat-title">New Alerts</div>
          <div className="stat-value">{counts.new}</div>
        </div>

        <div className="stat-card">
          <CheckCircle size={21} />
          <div className="stat-title">Resolved Alerts</div>
          <div className="stat-value">{counts.resolved}</div>
        </div>
      </div>

      <section className="panel">
        <div className="event-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              placeholder="Search alerts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="New">New</option>
            <option value="Acknowledged">Acknowledged</option>
            <option value="Investigating">Investigating</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <p className="empty-state">Loading alerts...</p>
        ) : filteredAlerts.length === 0 ? (
          <p className="empty-state">No matching alerts found.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Alert</th>
                  <th>Type</th>
                  <th>Source IP</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Detected</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredAlerts.map((alert) => (
                  <tr key={alert._id}>
                    <td><strong>{alert.title}</strong></td>
                    <td>{alert.alertType}</td>
                    <td>{alert.sourceIP}</td>
                    <td>
                      <span className={`severity ${getSeverityClass(alert.severity)}`}>
                        {alert.severity}
                      </span>
                    </td>
                    <td>{alert.status}</td>
                    <td>
                      {alert.createdAt
                        ? new Date(alert.createdAt).toLocaleString()
                        : "Unknown"}
                    </td>
                    <td>
                      <button
                        className="icon-button"
                        onClick={() => setSelectedAlert(alert)}
                        title="View alert"
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedAlert && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-heading">
              <h2>Threat Alert Details</h2>
              <button
                className="icon-button"
                onClick={() => setSelectedAlert(null)}
              >
                <X size={19} />
              </button>
            </div>

            <div className="alert-detail">
              <span className={`severity ${getSeverityClass(selectedAlert.severity)}`}>
                {selectedAlert.severity}
              </span>
              <h3>{selectedAlert.title}</h3>
              <p>{selectedAlert.description}</p>
            </div>

            <p><strong>Alert Type:</strong> {selectedAlert.alertType}</p>
            <p><strong>Source IP:</strong> {selectedAlert.sourceIP}</p>
            <p><strong>Status:</strong> {selectedAlert.status}</p>

            <div className="modal-actions">
              {selectedAlert.status === "New" && (
                <button
                  className="refresh-button"
                  disabled={actionLoading}
                  onClick={() => updateStatus(selectedAlert._id, "Acknowledged")}
                >
                  <CheckCircle size={16} />
                  Acknowledge
                </button>
              )}

              {selectedAlert.status !== "Resolved" && (
                <button
                  className="primary-button"
                  disabled={actionLoading}
                  onClick={() => convertToIncident(selectedAlert._id)}
                >
                  Convert to Incident
                  <ArrowRight size={16} />
                </button>
              )}

              {selectedAlert.status !== "Resolved" && (
                <button
                  className="refresh-button"
                  disabled={actionLoading}
                  onClick={() => updateStatus(selectedAlert._id, "Resolved")}
                >
                  Resolve
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Alerts;
