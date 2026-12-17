
import { useEffect, useState } from "react";
import {
  ClipboardList,
  Search,
  RefreshCw,
  Plus,
  Eye,
  X,
  CheckCircle,
} from "lucide-react";
import API from "../services/api";

function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    severity: "Medium",
    status: "Open",
    resolution: "",
  });

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/incidents");

      setIncidents(
        Array.isArray(response.data)
          ? response.data
          : response.data.incidents || []
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load incidents.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const createIncident = async (e) => {
    e.preventDefault();

    try {
      setActionLoading(true);

      await API.post("/incidents", form);

      setShowForm(false);
      setForm({
        title: "",
        description: "",
        severity: "Medium",
        status: "Open",
        resolution: "",
      });

      await fetchIncidents();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create incident.");
    } finally {
      setActionLoading(false);
    }
  };

  const updateIncident = async (id, updates) => {
    try {
      setActionLoading(true);

      await API.put(`/incidents/${id}`, updates);

      setSelectedIncident(null);
      await fetchIncidents();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update incident.");
    } finally {
      setActionLoading(false);
    }
  };

  const filteredIncidents = incidents.filter((incident) => {
    const term = search.toLowerCase();

    const matchesSearch = [
      incident.title,
      incident.description,
      incident.severity,
      incident.status,
    ].some((value) => String(value || "").toLowerCase().includes(term));

    const matchesStatus =
      statusFilter === "All" || incident.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getSeverityClass = (severity) =>
    `severity-${(severity || "low").toLowerCase()}`;

  const counts = {
    total: incidents.length,
    open: incidents.filter((i) => i.status === "Open").length,
    investigating: incidents.filter((i) => i.status === "Investigating").length,
    resolved: incidents.filter((i) => i.status === "Resolved").length,
  };

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">RESPONSE / INCIDENT MANAGEMENT</div>
          <h1>Incidents</h1>
          <p>Investigate, assign and resolve security incidents.</p>
        </div>

        <div className="heading-actions">
          <button
            className="refresh-button"
            onClick={fetchIncidents}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            className="primary-button"
            onClick={() => setShowForm(true)}
          >
            <Plus size={17} />
            Create Incident
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <ClipboardList size={21} />
          <div className="stat-title">Total Incidents</div>
          <div className="stat-value">{counts.total}</div>
        </div>

        <div className="stat-card">
          <div className="stat-title">Open</div>
          <div className="stat-value">{counts.open}</div>
        </div>

        <div className="stat-card">
          <div className="stat-title">Investigating</div>
          <div className="stat-value">{counts.investigating}</div>
        </div>

        <div className="stat-card">
          <CheckCircle size={21} />
          <div className="stat-title">Resolved</div>
          <div className="stat-value">{counts.resolved}</div>
        </div>
      </div>

      <section className="panel">
        <div className="event-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              placeholder="Search incidents..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="Investigating">Investigating</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <p className="empty-state">Loading incidents...</p>
        ) : filteredIncidents.length === 0 ? (
          <p className="empty-state">No incidents found.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Incident</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Assigned To</th>
                  <th>Created</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredIncidents.map((incident) => (
                  <tr key={incident._id}>
                    <td>
                      <strong>{incident.title}</strong>
                      <small className="table-description">
                        {incident.description?.slice(0, 65)}
                      </small>
                    </td>

                    <td>
                      <span className={`severity ${getSeverityClass(incident.severity)}`}>
                        {incident.severity}
                      </span>
                    </td>

                    <td>{incident.status}</td>

                    <td>
                      {incident.assignedTo?.name ||
                        incident.assignedTo ||
                        "Unassigned"}
                    </td>

                    <td>
                      {incident.createdAt
                        ? new Date(incident.createdAt).toLocaleDateString()
                        : "Unknown"}
                    </td>

                    <td>
                      <button
                        className="icon-button"
                        onClick={() => setSelectedIncident(incident)}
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

      {showForm && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-heading">
              <h2>Create Incident</h2>
              <button
                className="icon-button"
                onClick={() => setShowForm(false)}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={createIncident}>
              <label>Incident Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Suspicious Network Activity"
              />

              <label>Description</label>
              <textarea
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe the incident..."
              />

              <label>Severity</label>
              <select
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
              >
                {["Low", "Medium", "High", "Critical"].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>

              <button className="primary-button" type="submit" disabled={actionLoading}>
                {actionLoading ? "Creating..." : "Create Incident"}
              </button>
            </form>
          </div>
        </div>
      )}

      {selectedIncident && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-heading">
              <h2>Incident Details</h2>
              <button
                className="icon-button"
                onClick={() => setSelectedIncident(null)}
              >
                <X size={19} />
              </button>
            </div>

            <h3>{selectedIncident.title}</h3>
            <p>{selectedIncident.description}</p>

            <p><strong>Severity:</strong> {selectedIncident.severity}</p>
            <p><strong>Status:</strong> {selectedIncident.status}</p>
            <p>
              <strong>Assigned To:</strong>{" "}
              {selectedIncident.assignedTo?.name ||
                selectedIncident.assignedTo ||
                "Unassigned"}
            </p>
            <p><strong>Resolution:</strong> {selectedIncident.resolution || "Not resolved"}</p>

            <label>Update Status</label>
            <select
              value={selectedIncident.status}
              onChange={(e) =>
                setSelectedIncident({
                  ...selectedIncident,
                  status: e.target.value,
                })
              }
            >
              {["Open", "Investigating", "Resolved", "Closed"].map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>

            <label>Resolution Notes</label>
            <textarea
              value={selectedIncident.resolution || ""}
              onChange={(e) =>
                setSelectedIncident({
                  ...selectedIncident,
                  resolution: e.target.value,
                })
              }
              placeholder="Enter investigation or resolution notes..."
            />

            <button
              className="primary-button"
              disabled={actionLoading}
              onClick={() =>
                updateIncident(selectedIncident._id, {
                  status: selectedIncident.status,
                  resolution: selectedIncident.resolution,
                })
              }
            >
              Save Changes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Incidents;
