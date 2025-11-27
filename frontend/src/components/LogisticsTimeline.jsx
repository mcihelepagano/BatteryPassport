import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../AuthContext.jsx";

export default function LogisticsTimeline({ id }) {
  const [data, setData] = useState(null);
  const [toast, setToast] = useState(null);
  const latestTs = useRef(null);
  const dismissedSig = useRef(null);
  const { token, user } = useAuth();

  const labels = {
    REQUEST_CREATED: "Service request created",
    OWNER_VALIDATION: "Ownership validated",
    PICKUP_SCHEDULED: "Pickup scheduled",
    PICKUP_CONFIRMED: "Pickup confirmed",
    DELIVERED: "Delivered to destination"
  };

  const colors = {
    REQUEST_CREATED: "badge-blue",
    OWNER_VALIDATION: "badge-amber",
    PICKUP_SCHEDULED: "badge-purple",
    PICKUP_CONFIRMED: "badge-green",
    DELIVERED: "badge-teal"
  };

  const role = user?.role;
  const canStop = ["garagiste"].includes(role);
  const canValidate = ["owner"].includes(role);
  const canSchedule = ["garagiste"].includes(role);
  const canPickup = ["garagiste"].includes(role);
  const canDeliver = ["sorting-center"].includes(role);

  const actionButtons = [
    { label: "Stop Service", step: "stop-service", show: canStop },
    { label: "Validate Owner", step: "validate-owner", show: canValidate },
    { label: "Schedule Pickup", step: "schedule-pickup", show: canSchedule },
    { label: "Confirm Pickup", step: "confirm-pickup", show: canPickup },
    { label: "Confirm Delivery", step: "confirm-delivery", show: canDeliver, primary: true }
  ].filter(a => a.show);

  const toDate = (ts) => {
    if (!ts) return null;

    if (typeof ts === "number") {
      const isSeconds = ts < 1e11;
      return new Date(isSeconds ? ts * 1000 : ts);
    }

    if (typeof ts === "string") {
      if (/^\d+$/.test(ts)) {
        const num = Number(ts);
        const isSeconds = ts.length <= 10;
        return new Date(isSeconds ? num * 1000 : num);
      }
      const d = new Date(ts);
      return isNaN(d.getTime()) ? null : d;
    }

    if (typeof ts === "object") {
      const yyyy = ts.year;
      const mm = ts.month - 1;
      const dd = ts.day;
      const hh = ts.hour || 0;
      const mi = ts.minute || 0;
      const ss = ts.second || 0;
      const ms = ts.millisecond || 0;
      return new Date(Date.UTC(yyyy, mm, dd, hh, mi, ss, ms));
    }

    return null;
  };

  const formatTs = ts => {
    const d = toDate(ts);
    if (!d) return "";
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
  };

  const storageKey = `toastDismissed-${id}`;
  const loadDismissed = () => {
    if (dismissedSig.current) return;
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) dismissedSig.current = stored;
    } catch (_) {}
  };
  const saveDismissed = (sig) => {
    dismissedSig.current = sig;
    try {
      localStorage.setItem(storageKey, sig);
    } catch (_) {}
  };

  useEffect(() => {
    loadDismissed();
  }, [id]);

  // Load logistics data
  const load = () => {
    if (!token) return;
    fetch(`/battery/${id}/logistics`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(r => r.json())
      .then(setData)
      .catch(err => console.error("Logistics fetch error:", err));
  };

  useEffect(() => {
    load();

    const interval = setInterval(() => {
      load();
    }, 5000); // poll for updates

    return () => clearInterval(interval);
  }, [id, token]);

  // Trigger workflow step
  const action = async step => {
    await fetch(`/logistics/${id}/${step}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    load();
  };

  // ----------------------------
  //  DEDUPLICATION + SORTING
  // ----------------------------

  let events = (data?.events || []).filter(ev => ev && ev.type);

  // Demo: clear BAT-004 timeline to start fresh
  if (id === "BAT-004") {
    events = [];
  }

  events.sort((a, b) => {
    const ta = toDate(a.timestamp)?.getTime() || 0;
    const tb = toDate(b.timestamp)?.getTime() || 0;
    return ta - tb;
  });

  const uniqueEvents = [];
  const seen = new Set();
  for (const ev of events) {
    const key = `${ev.type}-${formatTs(ev.timestamp)}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueEvents.push(ev);
    }
  }

  // Notify on new events
  useEffect(() => {
    if (!uniqueEvents.length) return;
    const last = uniqueEvents[uniqueEvents.length - 1];
    const ts = formatTs(last.timestamp);
    const signature = `${last.type}-${ts}`;
    if (
      latestTs.current &&
      latestTs.current !== signature &&
      dismissedSig.current !== signature
    ) {
      setToast(`New logistic event: ${last.type}`);
    }
    latestTs.current = signature;
  }, [uniqueEvents]);

  const isLoading = !data;

  return (
    <>
      {toast && (
        <div className="toast">
          <span>{toast}</span>
          <button
            className="toast-close"
            onClick={() => {
              saveDismissed(latestTs.current);
              setToast(null);
            }}
          >
            x
          </button>
        </div>
      )}
      <div className="card-title">Logistics Timeline</div>

      {isLoading ? (
        <p>Loading timeline...</p>
      ) : !data.transferOrder ? (
        <p>No transfer order. Start workflow.</p>
      ) : (
        <>
          <p>
            <strong>Order:</strong> {data.transferOrder.id}
          </p>

          <ul className="timeline">
            {uniqueEvents.map((ev, index) => {
              const key = `${ev.type}-${index}`;
              const ts = formatTs(ev.timestamp);

              return (
                <li key={key}>
                  <div className="event-row">
                    <span className={`event-badge ${colors[ev.type] || ""}`}>
                      {labels[ev.type] || ev.type}
                    </span>
                  </div>
                  <div className="ts">{ts}</div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {!!actionButtons.length && (
        <div className="button-row">
          {actionButtons.map(btn => (
            <button
              key={btn.step}
              className={`btn ${btn.primary ? "btn-primary" : ""}`}
              onClick={() => action(btn.step)}
            >
              {btn.label}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
