import React, { useState } from "react";
import { useAuth } from "../AuthContext.jsx";

const demoUsers = [
  { username: "owner", password: "owner", role: "owner" },
  { username: "garagiste", password: "garage", role: "garagiste" },
  { username: "transporter", password: "transport", role: "transporter" },
  { username: "sorting-center", password: "dest", role: "sorting-center" },
  { username: "coordinator", password: "coord", role: "coordinator" }
];

export default function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState("owner");
  const [password, setPassword] = useState("owner");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(username, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const autofill = (u) => {
    setUsername(u.username);
    setPassword(u.password);
  };

  return (
    <div className="login-card">
      <div className="card-title">Login</div>
      <form onSubmit={submit} className="login-form">
        <label>
          <div>Username</div>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </label>
        <label>
          <div>Password</div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error && <div className="error">{error}</div>}
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? "Signing in..." : "Login"}
        </button>
      </form>

      <div className="login-presets">
        <div className="preset-title">Demo users</div>
        <div className="preset-list">
          {demoUsers.map((u) => (
            <button
              key={u.username}
              className="preset-btn"
              type="button"
              onClick={() => autofill(u)}
            >
              {u.username}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
