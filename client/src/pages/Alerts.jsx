
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Search,
  RefreshCw,
  Eye,
  X,
  ArrowRight,
  CheckCircle,
  Plus,
  ShieldAlert,
} from "lucide-react";
import API from "../services/api";

const initialForm = {
  title: "",
  description: "",
  sourceIP: "",
  alertType: "",
  severity: "Medium",
  relatedEvent: "",
};

function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [events, setEvents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedAlert, setSelectedAlert] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [form, setForm] = useState(initialForm);
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch alerts from the backend
  const fetchAlerts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/alerts");

      const data = response.data;
      setAlerts(
        Array.isArray(data)
          ? data
          : Array.isArray(data.alerts)
            ? data.alerts
            : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load threat alerts."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch security events for the optional event selector
  const fetchEvents = async () => {
    try {
      const response = await API.get("/events");
      const data = response.data;

      setEvents(
        Array.isArray(data)
          ? data
          : Array.isArray(data.events)
            ? data.events
            : []
      );
    } catch (err) {
      console.error("Unable to load security events:", err);
    }
  };

  useEffect(() => {
    fetchAlerts();
    fetchEvents();
  }, []);

  // Create a new alert
  const handleCreateAlert = async (e) => {
    e.preventDefault();

    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        sourceIP: form.sourceIP.trim(),
        alertType: form.alertType.trim(),
        severity: form.severity,
      };

      if (form.relatedEvent) {
        payload.relatedEvent = form.relatedEvent;
      }

      const response = await API.post("/alerts", payload);

      setShowCreateModal(false);
      setForm(initialForm);

      setSuccess(
        response.data.message || "Threat alert created successfully."
      );

      await fetchAlerts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create threat alert."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Update alert status
  const updateStatus = async (id, status) => {
    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      await API.put(`/alerts/${id}`, { status });

      setSelectedAlert(null);
      setSuccess(`Alert status updated to ${status}.`);

      await fetchAlerts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update alert."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Convert an alert into an incident
  const convertToIncident = async (id) => {
    try {
      setActionLoading(true);
      setError("");
      setSuccess("");

      await API.post(`/alerts/${id}/convert`);

      setSelectedAlert(null);
      setSuccess("Alert successfully converted into an incident.");

      await fetchAlerts();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to convert alert into an incident."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const getSeverityClass = (severity) =>
    `severity-${(severity || "low").toLowerCase()}`;

  // Search and filter alerts
  const filteredAlerts = alerts.filter((alert) => {
    const term = search.toLowerCase();

    const matchesSearch = [
      alert.title,
      alert.description,
      alert.sourceIP,
      alert.alertType,
    ].some((value) =>
      String(value || "").toLowerCase().includes(term)
    );

    const matchesSeverity =
      severityFilter === "All" ||
      alert.severity === severityFilter;

    const matchesStatus =
      statusFilter === "All" ||
      alert.status === statusFilter;

    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const counts = {
    total: alerts.length,
    critical: alerts.filter(
      (a) => a.severity === "Critical"
    ).length,
    new: alerts.filter(
      (a) => a.status === "New"
    ).length,
    resolved: alerts.filter(
      (a) => a.status === "Resolved"
    ).length,
  };

  return (
    <div className="dashboard-page">
      {/* Page heading */}
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            MONITORING / THREAT INTELLIGENCE
          </div>

          <h1>Threat Alerts</h1>

          <p>
            Identify, prioritize and respond to security threats.
          </p>
        </div>

        <div className="heading-actions">
          <button
            className="refresh-button"
            onClick={fetchAlerts}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="primary-button"
            onClick={() => {
              setError("");
              setSuccess("");
              setShowCreateModal(true);
            }}
          >
            <Plus size={17} />
            Create Alert
          </button>
        </div>
      </div>

      {/* Success and error messages */}
      {error && (
        <div className="error-banner">
          <AlertTriangle size={16} />
          {error}
        </div>
      )}

      {success && (
        <div className="success-message">
          <CheckCircle size={16} />
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="stats-grid">
        <div className="stat-card">
          <AlertTriangle size={21} />
          <div className="stat-title">Total Alerts</div>
          <div className="stat-value">{counts.total}</div>
          <div className="stat-footer">All recorded alerts</div>
        </div>

        <div className="stat-card">
          <AlertTriangle size={21} />
          <div className="stat-title">Critical Alerts</div>
          <div className="stat-value">{counts.critical}</div>
          <div className="stat-footer">Require immediate attention</div>
        </div>

        <div className="stat-card">
          <Eye size={21} />
          <div className="stat-title">New Alerts</div>
          <div className="stat-value">{counts.new}</div>
          <div className="stat-footer">Awaiting investigation</div>
        </div>

        <div className="stat-card">
          <CheckCircle size={21} />
          <div className="stat-title">Resolved Alerts</div>
          <div className="stat-value">{counts.resolved}</div>
          <div className="stat-footer">Successfully resolved</div>
        </div>
      </div>

      {/* Alerts table */}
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
            onChange={(e) =>
              setSeverityFilter(e.target.value)
            }
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
          >
            <option value="All">All Statuses</option>
            <option value="New">New</option>
            <option value="Acknowledged">Acknowledged</option>
            <option value="Investigating">Investigating</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        {loading ? (
          <p className="empty-state">Loading alerts...</p>
        ) : filteredAlerts.length === 0 ? (
          <p className="empty-state">
            {alerts.length === 0
              ? "No threat alerts yet. Create your first alert."
              : "No matching alerts found."}
          </p>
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
                    <td>
                      <strong>{alert.title}</strong>
                    </td>

                    <td>{alert.alertType}</td>
                    <td>{alert.sourceIP}</td>

                    <td>
                      <span
                        className={`severity ${getSeverityClass(
                          alert.severity
                        )}`}
                      >
                        {alert.severity}
                      </span>
                    </td>

                    <td>{alert.status}</td>

                    <td>
                      {alert.createdAt
                        ? new Date(
                            alert.createdAt
                          ).toLocaleString()
                        : "Unknown"}
                    </td>

                    <td>
                      <button
                        className="icon-button"
                        onClick={() =>
                          setSelectedAlert(alert)
                        }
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

      {/* Create Alert Modal */}
      {showCreateModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-heading">
              <h2>
                <ShieldAlert
                  size={19}
                  style={{
                    display: "inline",
                    marginRight: "8px",
                    verticalAlign: "middle",
                  }}
                />
                Create Threat Alert
              </h2>

              <button
                type="button"
                className="icon-button"
                onClick={() => {
                  setShowCreateModal(false);
                  setForm(initialForm);
                }}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreateAlert}>
              <label>Alert Title *</label>
              <input
                type="text"
                placeholder="e.g. Brute Force Attack Detected"
                value={form.title}
                onChange={(e) =>
                  setForm({
                    ...form,
                    title: e.target.value,
                  })
                }
                required
                maxLength={150}
              />

              <label>Alert Type *</label>
              <input
                type="text"
                placeholder="e.g. Brute Force Attack"
                value={form.alertType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    alertType: e.target.value,
                  })
                }
                required
                maxLength={100}
              />

              <label>Source IP Address *</label>
              <input
                type="text"
                placeholder="e.g. 185.220.101.45"
                value={form.sourceIP}
                onChange={(e) =>
                  setForm({
                    ...form,
                    sourceIP: e.target.value,
                  })
                }
                required
              />

              <label>Severity *</label>
              <select
                value={form.severity}
                onChange={(e) =>
                  setForm({
                    ...form,
                    severity: e.target.value,
                  })
                }
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>

              <label>Related Security Event (Optional)</label>
              <select
                value={form.relatedEvent}
                onChange={(e) =>
                  setForm({
                    ...form,
                    relatedEvent: e.target.value,
                  })
                }
              >
                <option value="">No related event</option>

                {events.map((event) => (
                  <option
                    key={event._id}
                    value={event._id}
                  >
                    {event.eventType || "Security Event"} —{" "}
                    {event.sourceIP || "Unknown IP"}
                  </option>
                ))}
              </select>

              <label>Description *</label>
              <textarea
                placeholder="Describe the detected threat, suspicious activity and potential impact..."
                value={form.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    description: e.target.value,
                  })
                }
                required
                maxLength={2000}
              />

              <div className="modal-actions">
                <button
                  type="button"
                  className="refresh-button"
                  disabled={actionLoading}
                  onClick={() => {
                    setShowCreateModal(false);
                    setForm(initialForm);
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={actionLoading}
                >
                  <Plus size={16} />
                  {actionLoading
                    ? "Creating..."
                    : "Create Alert"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Alert Details Modal */}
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
              <span
                className={`severity ${getSeverityClass(
                  selectedAlert.severity
                )}`}
              >
                {selectedAlert.severity}
              </span>

              <h3>{selectedAlert.title}</h3>
              <p>{selectedAlert.description}</p>
            </div>

            <p>
              <strong>Alert Type:</strong>{" "}
              {selectedAlert.alertType}
            </p>

            <p>
              <strong>Source IP:</strong>{" "}
              {selectedAlert.sourceIP}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              {selectedAlert.status}
            </p>

            <p>
              <strong>Related Event:</strong>{" "}
              {selectedAlert.relatedEvent?.eventType ||
                "None"}
            </p>

            <div className="modal-actions">
              {selectedAlert.status === "New" && (
                <button
                  className="refresh-button"
                  disabled={actionLoading}
                  onClick={() =>
                    updateStatus(
                      selectedAlert._id,
                      "Acknowledged"
                    )
                  }
                >
                  <CheckCircle size={16} />
                  Acknowledge
                </button>
              )}

              {selectedAlert.status === "Acknowledged" && (
                <button
                  className="refresh-button"
                  disabled={actionLoading}
                  onClick={() =>
                    updateStatus(
                      selectedAlert._id,
                      "Investigating"
                    )
                  }
                >
                  Start Investigation
                </button>
              )}

              {selectedAlert.status !== "Resolved" && (
                <button
                  className="primary-button"
                  disabled={actionLoading}
                  onClick={() =>
                    convertToIncident(selectedAlert._id)
                  }
                >
                  Convert to Incident
                  <ArrowRight size={16} />
                </button>
              )}

              {selectedAlert.status !== "Resolved" && (
                <button
                  className="refresh-button"
                  disabled={actionLoading}
                  onClick={() =>
                    updateStatus(
                      selectedAlert._id,
                      "Resolved"
                    )
                  }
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
