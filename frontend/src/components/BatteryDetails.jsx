import React, { useEffect, useState } from "react";
import { useAuth } from "../AuthContext.jsx";

export default function BatteryDetails({ id }) {
  const [battery, setBattery] = useState(null);
  const [model, setModel] = useState(null);
  const [perf, setPerf] = useState(null);
  const [hier, setHier] = useState(null);
  const [error, setError] = useState(null);
  const { token } = useAuth();

  const renderMeter = (label, value, max = 100, suffix = "%") => {
    if (value === undefined || value === null || Number.isNaN(value)) return null;
    const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
    return (
      <div className="meter-row">
        <div className="meter-label">{label}</div>
        <div className="meter-bar">
          <div className="meter-fill" style={{ width: `${pct}%` }} />
        </div>
        <div className="meter-value">
          {value}
          {suffix}
        </div>
      </div>
    );
  };

  useEffect(() => {
    if (!token) return;
    setError(null);
    const headers = { Authorization: `Bearer ${token}` };

    const safeJson = async (res) => {
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      return res.json();
    };

    fetch(`/battery/${id}`, { headers })
      .then(safeJson)
      .then(setBattery)
      .catch(err => {
        console.error("Battery load error", err);
        setError("Session expired or unauthorized. Please log in again.");
        setBattery(null);
      });

    fetch(`/battery/${id}/model`, { headers }).then(safeJson).then(setModel).catch(() => setModel(null));
    fetch(`/battery/${id}/performance`, { headers }).then(safeJson).then(setPerf).catch(() => setPerf(null));
    fetch(`/battery/${id}/hierarchy`, { headers }).then(safeJson).then(setHier).catch(() => setHier(null));
  }, [id, token]);

  if (error) return <p>{error}</p>;
  if (!battery) return <p>Loading...</p>;

  const socDisplay = perf?.performance?.SOC_pct;
  const socShown = id === "BAT-004" && socDisplay !== undefined && socDisplay !== null
    ? Math.min(Number(socDisplay) || 0, 5)
    : socDisplay;

  return (
    <>
      <div className="card-title">Battery {id}</div>
      {id === "BAT-004" && (
        <div className="alert-card">
          <div className="alert-title">Issue detected</div>
          <div className="alert-body">
            This unit is flagged for replacement. Proceed with owner validation and send to sorting center.
          </div>
        </div>
      )}

      {perf && (
        <>
          <h4>Performance</h4>
          <div className="meter-grid">
            {renderMeter("SOH", perf.performance?.SOH_pct)}
            {renderMeter("SOC", socShown)}
            {renderMeter("Warranty", perf.durability?.warrantyInYears, 10, " yrs")}
          </div>
          <div className="key-value">
            <div className="k-label">SOH</div>
            <div className="k-value">{perf.performance?.SOH_pct}%</div>

            <div className="k-label">SOC</div>
            <div className="k-value">{socShown}%</div>

            <div className="k-label">RUL</div>
            <div className="k-value">{perf.performance?.RUL_km} km</div>

            <div className="k-label">Warranty</div>
            <div className="k-value">{perf.durability?.warrantyInYears} years</div>

            <div className="k-label">Incidents</div>
            <div className="k-value">{perf.durability?.incidents}</div>
          </div>
        </>
      )}

      {model && (
        <>
          <h4>Model & Chemistry</h4>
          <div className="key-value">
            <div className="k-label">Model</div>
            <div className="k-value">{model.model?.name}</div>

            <div className="k-label">Chemistry</div>
            <div className="k-value">{model.composition?.batteryChemistry}</div>

            <div className="k-label">Carbon footprint</div>
            <div className="k-value">
              {model.carbonFootprint?.carbonFootprintDeclared} kg CO₂/kWh
            </div>
          </div>
        </>
      )}

      {hier && (
        <>
          <h4>Structure</h4>
          <div className="key-value">
            <div className="k-label">Pack</div>
            <div className="k-value">{hier.pack?.id}</div>

            <div className="k-label">Modules</div>
            <div className="k-value">{hier.modules?.length || 0}</div>

            <div className="k-label">Cells</div>
            <div className="k-value">{hier.cells?.length || 0}</div>
          </div>
        </>
      )}
    </>
  );
}
