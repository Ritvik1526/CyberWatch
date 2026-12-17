
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Lock, Mail, Eye, EyeOff, ArrowRight } from "lucide-react";
import API from "../services/api";

function Login({ onLogin }) {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/auth/login", formData);

      const { token, user } = response.data;

      localStorage.setItem("cyberwatch_token", token);
      localStorage.setItem("cyberwatch_user", JSON.stringify(user));

      onLogin(user);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-brand">
        <div className="brand-icon">
          <Shield size={25} />
        </div>
        <span>CyberWatch</span>
        <small>SECURITY OPERATIONS PLATFORM</small>
      </div>

      <div className="login-card">
        <div className="login-icon">
          <Lock size={24} />
        </div>

        <div className="login-heading">
          <h1>Welcome back</h1>
          <p>Sign in to access your security operations center.</p>
        </div>

        {error && (
          <div className="error-banner">{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email address</label>
          <div className="login-input">
            <Mail size={17} />
            <input
              id="email"
              name="email"
              type="email"
              placeholder="analyst@company.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <label htmlFor="password">Password</label>
          <div className="login-input">
            <Lock size={17} />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          <button
            type="submit"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in to CyberWatch"}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>

        <div className="login-security">
          <Shield size={15} />
          <span>Protected by secure authentication</span>
        </div>
      </div>

      <div className="login-footer">
        CYBERWATCH © 2026 · SECURITY OPERATIONS CENTER
      </div>
    </div>
  );
}

export default Login;
