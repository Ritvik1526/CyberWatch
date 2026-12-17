  import "./App.css";

  import { useEffect, useState } from "react";
  import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
  } from "react-router-dom";

  import API from "./services/api";

  import Layout from "./components/Layout";
  import Login from "./pages/Login";
  import Dashboard from "./pages/Dashboard";
  import Events from "./pages/Events";
  import Alerts from "./pages/Alerts";
  import Incidents from "./pages/Incidents";
  import Analytics from "./pages/Analytics";
  import AuditLogs from "./pages/AuditLogs";
  import Settings from "./pages/Settings";

  function ProtectedLayout({ user, onLogout, onUserUpdate }) {
    if (!user) {
      return <Navigate to="/login" replace />;
    }

    return (
      <Layout
        user={user}
        onLogout={onLogout}
        onUserUpdate={onUserUpdate}
      />
    );
  }

  function App() {
    const [user, setUser] = useState(null);
    const [initializing, setInitializing] = useState(true);

    // Restore the logged-in session when the application opens
    useEffect(() => {
      const restoreSession = async () => {
        const token = localStorage.getItem("cyberwatch_token");

        if (!token) {
          setInitializing(false);
          return;
        }

        try {
          const response = await API.get("/auth/me");
          const currentUser = response.data.user || response.data;

          setUser(currentUser);
          localStorage.setItem(
            "cyberwatch_user",
            JSON.stringify(currentUser)
          );
        } catch (error) {
          console.error("Session restoration failed:", error);

          localStorage.removeItem("cyberwatch_token");
          localStorage.removeItem("cyberwatch_user");
          setUser(null);
        } finally {
          setInitializing(false);
        }
      };

      restoreSession();
    }, []);

    const handleLogin = (loggedInUser) => {
      setUser(loggedInUser);
    };

    const handleLogout = () => {
      localStorage.removeItem("cyberwatch_token");
      localStorage.removeItem("cyberwatch_user");
      setUser(null);
    };

    const handleUserUpdate = (updatedUser) => {
      setUser(updatedUser);
    };

    if (initializing) {
      return (
        <div className="loading-screen">
          <div className="loading-brand">CYBERWATCH</div>
          <div className="loading-spinner"></div>
          <p>Initializing security operations center...</p>
        </div>
      );
    }

    return (
      <BrowserRouter>
        <Routes>
          {/* Public login page */}
          <Route
            path="/login"
            element={
              user ? (
                <Navigate to="/" replace />
              ) : (
                <Login onLogin={handleLogin} />
              )
            }
          />

          {/* Protected application pages */}
          <Route
            element={
              <ProtectedLayout
                user={user}
                onLogout={handleLogout}
                onUserUpdate={handleUserUpdate}
              />
            }
          >
            <Route path="/" element={<Dashboard />} />
            <Route path="/events" element={<Events />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/incidents" element={<Incidents />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/audit-logs" element={<AuditLogs />} />
            <Route
              path="/settings"
              element={<Settings user={user} onUserUpdate={handleUserUpdate} />}
            />
          </Route>

          {/* Unknown routes */}
          <Route
            path="*"
            element={<Navigate to={user ? "/" : "/login"} replace />}
          />
        </Routes>
      </BrowserRouter>
    );
  }

  export default App;
