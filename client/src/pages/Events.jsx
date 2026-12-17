
import { useEffect, useState } from "react";
import {
  Activity,
  Search,
  RefreshCw,
  Plus,
  X,
  Trash2,
  Eye,
} from "lucide-react";
import API from "../services/api";

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const [form, setForm] = useState({
    eventType: "",
    sourceIP: "",
    destinationIP: "",
    protocol: "TCP",
    severity: "Medium",
    description: "",
  });

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await API.get("/events");
      setEvents(Array.isArray(response.data) ? response.data : response.data.events || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load security events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();

    try {
      await API.post("/events", form);
      setShowForm(false);
      setForm({
        eventType: "",
        sourceIP: "",
        destinationIP: "",
        protocol: "TCP",
        severity: "Medium",
        description: "",
      });
      fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create event.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;

    try {
      await API.delete(`/events/${id}`);
      setSelectedEvent(null);
      fetchEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete event.");
    }
  };

  const getSeverityClass = (severity) => {
    return `severity-${(severity || "low").toLowerCase()}`;
  };

  const filteredEvents = events.filter((event) => {
    const term = search.toLowerCase();

    const matchesSearch = [
      event.eventType,
      event.sourceIP,
      event.destinationIP,
      event.protocol,
      event.description,
    ].some((value) => String(value || "").toLowerCase().includes(term));

    const matchesSeverity =
      severityFilter === "All" || event.severity === severityFilter;

    return matchesSearch && matchesSeverity;
  });

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">MONITORING / EVENTS</div>
          <h1>Security Events</h1>
          <p>Monitor and investigate detected network activity.</p>
        </div>

        <div className="heading-actions">
          <button className="refresh-button" onClick={fetchEvents} disabled={loading}>
            <RefreshCw size={16} />
            Refresh
          </button>

          <button className="primary-button" onClick={() => setShowForm(true)}>
            <Plus size={17} />
            Create Event
          </button>
        </div>
      </div>

      <div className="stats-grid event-stats">
        <div className="stat-card">
          <Activity size={21} />
          <div className="stat-title">Total Events</div>
          <div className="stat-value">{events.length}</div>
        </div>

        <div className="stat-card">
          <div className="stat-title">Critical Events</div>
          <div className="stat-value">
            {events.filter((e) => e.severity === "Critical").length}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-title">High Severity</div>
          <div className="stat-value">
            {events.filter((e) => e.severity === "High").length}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-title">New Events</div>
          <div className="stat-value">
            {events.filter((e) => e.status === "New").length}
          </div>
        </div>
      </div>

      <section className="panel">
        <div className="event-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              placeholder="Search events, IP addresses, protocols..."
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
        </div>

        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <p className="empty-state">Loading security events...</p>
        ) : filteredEvents.length === 0 ? (
          <p className="empty-state">No matching security events found.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Event Type</th>
                  <th>Source IP</th>
                  <th>Destination IP</th>
                  <th>Protocol</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Time</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredEvents.map((event) => (
                  <tr key={event._id}>
                    <td><strong>{event.eventType}</strong></td>
                    <td>{event.sourceIP}</td>
                    <td>{event.destinationIP}</td>
                    <td>{event.protocol}</td>
                    <td>
                      <span className={`severity ${getSeverityClass(event.severity)}`}>
                        {event.severity}
                      </span>
                    </td>
                    <td>{event.status}</td>
                    <td>{new Date(event.createdAt || event.timestamp).toLocaleString()}</td>
                    <td>
                      <button className="icon-button" onClick={() => setSelectedEvent(event)} title="View event">
                        <Eye size={16} />
                      </button>
                      <button className="icon-button danger" onClick={() => handleDelete(event._id)} title="Delete event">
                        <Trash2 size={16} />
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
              <h2>Create Security Event</h2>
              <button className="icon-button" onClick={() => setShowForm(false)}>
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <label>Event Type</label>
              <input required value={form.eventType} onChange={(e) => setForm({ ...form, eventType: e.target.value })} placeholder="e.g. Port Scan Detected" />

              <label>Source IP</label>
              <input required value={form.sourceIP} onChange={(e) => setForm({ ...form, sourceIP: e.target.value })} placeholder="192.168.1.10" />

              <label>Destination IP</label>
              <input required value={form.destinationIP} onChange={(e) => setForm({ ...form, destinationIP: e.target.value })} placeholder="10.0.0.5" />

              <label>Protocol</label>
              <select value={form.protocol} onChange={(e) => setForm({ ...form, protocol: e.target.value })}>
                {["TCP", "UDP", "ICMP", "HTTP", "HTTPS", "OTHER"].map((p) => <option key={p}>{p}</option>)}
              </select>

              <label>Severity</label>
              <select value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
                {["Low", "Medium", "High", "Critical"].map((s) => <option key={s}>{s}</option>)}
              </select>

              <label>Description</label>
              <textarea required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe the security event..." />

              <button className="primary-button" type="submit">
                Create Event
              </button>
            </form>
          </div>
        </div>
      )}

      {selectedEvent && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-heading">
              <h2>Event Details</h2>
              <button className="icon-button" onClick={() => setSelectedEvent(null)}>
                <X size={19} />
              </button>
            </div>

            <p><strong>Event:</strong> {selectedEvent.eventType}</p>
            <p><strong>Source IP:</strong> {selectedEvent.sourceIP}</p>
            <p><strong>Destination IP:</strong> {selectedEvent.destinationIP}</p>
            <p><strong>Protocol:</strong> {selectedEvent.protocol}</p>
            <p><strong>Severity:</strong> {selectedEvent.severity}</p>
            <p><strong>Status:</strong> {selectedEvent.status}</p>
            <p><strong>Description:</strong> {selectedEvent.description}</p>

            <button className="danger-button" onClick={() => handleDelete(selectedEvent._id)}>
              <Trash2 size={16} /> Delete Event
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Events;
