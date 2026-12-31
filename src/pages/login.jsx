
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://https://careerly-rxyn.onrender.com/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Login failed.");
      }

      // Clear any previous session
      localStorage.removeItem("careerly_token");
      sessionStorage.removeItem("careerly_token");

      // Save token based on Remember Me
      const storage = rememberMe ? localStorage : sessionStorage;

      storage.setItem("careerly_token", data.access_token);
      storage.setItem("careerly_user", JSON.stringify(data.user));

      // Redirect to dashboard
      navigate("/dashboard");

    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">

        <h1 className="logo">Careerly<span>.</span></h1>

        <h2>Welcome Back!</h2>

        <p className="subtitle">
          Continue your journey towards your dream career.
        </p>

        <form onSubmit={handleSubmit}>

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

        <label>Password</label>
<div className="password-wrapper">
  <input
    type={showPassword ? "text" : "password"}
    placeholder="Enter your password"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    required
  />

  <button
    type="button"
    className="show-password"
    onClick={() => setShowPassword(!showPassword)}
  >
    {showPassword ? "Hide" : "Show"}
  </button>
</div>

          <div className="form-options">
            <label className="remember">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember me
            </label>

            <a
              href="#forgot"
              onClick={(e) => {
                e.preventDefault();
                setError("Password reset is not available yet.");
              }}
            >
              <Link to="/forgot-password">
  Forgot password?
</Link>
            </a>
          </div>

          {error && (
            <p style={{ color: "red" }}>{error}</p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Signing In..." : "Sign In"}
          </button>

        </form>

        <p className="switch-page">
          Don't have an account?
          <Link to="/register"> Create Account</Link>
        </p>

      </div>
    </div>
  );
}

export default Login;
