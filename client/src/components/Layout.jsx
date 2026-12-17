
import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

function Layout({ user, onLogout, onUserUpdate }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavigate = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  return (
    <div className="app-layout">
      {mobileMenuOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <div className={mobileMenuOpen ? "sidebar-open" : ""}>
        <Sidebar
          activePage={location.pathname}
          onNavigate={handleNavigate}
          onLogout={onLogout}
        />
      </div>

      <div className="main-area">
        <Topbar
          user={user}
          onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        />

        <main className="main-content">
          <Outlet context={{ user, onUserUpdate }} />
        </main>
      </div>
    </div>
  );
}

export default Layout;
