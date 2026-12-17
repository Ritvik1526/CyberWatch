
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  BarChart3,
  RefreshCw,
  Activity,
  ShieldAlert,
} from "lucide-react";
import API from "../services/api";

const COLORS = ["#e06c60", "#e3a64b", "#62b5a2", "#6495ed"];

function Analytics() {
  const [eventData, setEventData] = useState([]);
  const [threatData, setThreatData] = useState([]);
  const [protocolData, setProtocolData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");

      const [eventsResponse, threatsResponse] = await Promise.all([
        API.get("/analytics/events"),
        API.get("/analytics/threats"),
      ]);

      const events = eventsResponse.data.analytics;
      const threats = threatsResponse.data.analytics;

      setEventData(events?.eventsBySeverity || []);
      setProtocolData(events?.eventsByProtocol || []);
      setThreatData(threats?.threatsBySeverity || []);

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load analytics data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const severityData = ["Critical", "High", "Medium", "Low"]
    .map((severity) => ({
      name: severity,
      value: threatData.find(
        (item) => item.severity === severity
      )?.count || 0,
    }))
    .filter((item) => item.value > 0);

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            ANALYSIS / SECURITY INTELLIGENCE
          </div>
          <h1>Security Analytics</h1>
          <p>Understand security activity and threat patterns.</p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchAnalytics}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="analytics-summary">
        <div className="stat-card">
          <Activity size={21} />
          <div className="stat-title">Event Data Points</div>
          <div className="stat-value">
            {eventData.reduce((sum, item) => sum + item.count, 0)}
          </div>
        </div>

        <div className="stat-card">
          <ShieldAlert size={21} />
          <div className="stat-title">Threat Categories</div>
          <div className="stat-value">
            {threatData.length}
          </div>
        </div>
      </div>

      <div className="analytics-grid">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Security Events by Severity</h2>
              <p>Distribution of recorded security events</p>
            </div>
            <BarChart3 size={20} />
          </div>

          {loading ? (
            <p className="empty-state">Loading chart...</p>
          ) : eventData.length === 0 ? (
            <p className="empty-state">
              No event analytics available.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={eventData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#283746" />
                <XAxis dataKey="severity" stroke="#93a4b5" />
                <YAxis stroke="#93a4b5" allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="count"
                  name="Total Events"
                  fill="#6495ed"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </section>

        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Threat Severity Distribution</h2>
              <p>Breakdown of detected threat levels</p>
            </div>
            <ShieldAlert size={20} />
          </div>

          {loading ? (
            <p className="empty-state">Loading chart...</p>
          ) : severityData.length === 0 ? (
            <p className="empty-state">
              No threat distribution available.
            </p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={severityData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label
                  >
                    {severityData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>

              <div className="severity-breakdown">
                {severityData.map((item) => (
                  <div className="severity-row" key={item.name}>
                    <span>{item.name}</span>
                    <strong>{item.value}</strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Network Protocol Breakdown</h2>
            <p>Distribution of recorded network protocols</p>
          </div>
        </div>

        {loading ? (
          <p className="empty-state">Loading protocol data...</p>
        ) : protocolData.length === 0 ? (
          <p className="empty-state">
            No protocol data available.
          </p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Protocol</th>
                  <th>Event Count</th>
                </tr>
              </thead>
              <tbody>
                {protocolData.map((item, index) => (
                  <tr key={`${item.protocol}-${index}`}>
                    <td>{item.protocol || "Unknown"}</td>
                    <td>{item.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Analytics;
