import React, { useState } from "react";
import BatteryList from "./components/BatteryList.jsx";
import BatteryDetails from "./components/BatteryDetails.jsx";
import LogisticsTimeline from "./components/LogisticsTimeline.jsx";
import QrScanner from "./components/QrScanner.jsx";

export default function App() {
  const [selectedId, setSelectedId] = useState(null);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-title">Battery Passport — Challenge 2</div>
        <div className="app-subtitle">
          Scan or select a battery to see its passport and workflow.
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
