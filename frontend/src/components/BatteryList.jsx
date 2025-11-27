import React, { useEffect, useState } from "react";
import { useAuth } from "../AuthContext.jsx";

function badgeClass(status) {
  if (!status) return "status-badge";
  const s = status.toLowerCase();
  if (s.includes("original")) return "status-badge status-original";
  if (s.includes("pending")) return "status-badge status-pending";
  if (s.includes("waste")) return "status-badge status-waste";
  return "status-badge";
}

export default function BatteryList({ onSelect, selectedId }) {
  const [batteries, setBatteries] = useState([]);
  const { token } = useAuth();

  useEffect(() => {
    if (!token) return;
    fetch("/battery", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(async r => {
        if (!r.ok) throw new Error(`Battery fetch failed (${r.status})`);
        return r.json();
      })
      .then(data => {
        if (Array.isArray(data)) setBatteries(data);
        else setBatteries([]);
      })
      .catch(err => {
        console.error("Battery list load error", err);
        setBatteries([]);
      });
  }, [token]);

  return (
    <div className="battery-list">
      {batteries.map(b => {
        const isIssue = b.id === "BAT-004";
        return (
          <div
            key={b.id}
            className={
              "battery-item" + (b.id === selectedId ? " selected" : "")
            }
            onClick={() => onSelect(b.id)}
          >
            <div>{b.id}</div>
            <div className="badge-stack">
              <div className={badgeClass(b.status)}>{b.status}</div>
              {isIssue && <div className="status-badge status-issue">Needs attention</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
