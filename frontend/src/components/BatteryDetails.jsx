import React, { useEffect, useState } from "react";

export default function BatteryDetails({ id }) {
  const [battery, setBattery] = useState(null);
  const [model, setModel] = useState(null);
  const [perf, setPerf] = useState(null);
  const [hier, setHier] = useState(null);

  useEffect(() => {
    fetch(`/battery/${id}`).then(r => r.json()).then(setBattery);
    fetch(`/battery/${id}/model`).then(r => r.json()).then(setModel);
    fetch(`/battery/${id}/performance`).then(r => r.json()).then(setPerf);
    fetch(`/battery/${id}/hierarchy`).then(r => r.json()).then(setHier);
  }, [id]);

  if (!battery) return <p>Loading...</p>;

  return (
    <>
      <div className="card-title">Battery {id}</div>

      {perf && (
        <>
          <h4>Performance</h4>
          <div className="key-value">
            <div className="k-label">SOH</div>
            <div className="k-value">{perf.performance?.SOH_pct}%</div>

            <div className="k-label">SOC</div>
            <div className="k-value">{perf.performance?.SOC_pct}%</div>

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
            <div className="k-value">{hier.modules.length}</div>

            <div className="k-label">Cells</div>
            <div className="k-value">{hier.cells.length}</div>
          </div>
        </>
      )}
    </>
  );
}
