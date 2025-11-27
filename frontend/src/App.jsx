import React, { useState } from "react";
import BatteryList from "./components/BatteryList.jsx";
import BatteryDetails from "./components/BatteryDetails.jsx";
import LogisticsTimeline from "./components/LogisticsTimeline.jsx";
import QrScanner from "./components/QrScanner.jsx";
import Login from "./components/Login.jsx";
import { useAuth } from "./AuthContext.jsx";

export default function App() {
  const { user, logout, loading } = useAuth();
  const [selectedId, setSelectedId] = useState("BAT-004"); // demo focus

  if (loading) return null;

  if (!user) {
    return (
      <div className="app-shell">
        <header className="app-header">
          <div className="app-title">Battery Passport - Challenge 2</div>
          <div className="app-subtitle">
            Please log in to view and interact with the passport.
          </div>
        </header>
        <main className="app-main">
          <div className="card">
            <Login />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-title">Battery Passport - Challenge 2</div>
        <div className="app-subtitle">
          Scan or select a battery to see its passport and workflow.
        </div>
        <div className="user-chip">
          <div className="user-name">{user.username}</div>
          <div className="user-role">{user.role}</div>
          <button className="btn btn-ghost" onClick={logout}>Logout</button>
        </div>
      </header>

      <main className="app-main">
        <div className="card">
          <div className="card-title">Scan QR or Select Battery</div>
          <QrScanner onScan={setSelectedId} />
          <BatteryList onSelect={setSelectedId} selectedId={selectedId} />
        </div>

        <div className="details-grid">
          <div className="card">
            {selectedId ? (
              <BatteryDetails id={selectedId} />
            ) : (
              <p>Select a battery...</p>
            )}
          </div>

          <div className="card">
            {selectedId ? (
              <LogisticsTimeline id={selectedId} />
            ) : (
              <p>Workflow timeline will appear here.</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
