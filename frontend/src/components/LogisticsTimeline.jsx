import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../AuthContext.jsx";

export default function LogisticsTimeline({ id }) {
  const [data, setData] = useState(null);
  const [toast, setToast] = useState(null);
  const latestTs = useRef(null);
  const dismissedSig = useRef(null);
  const { token, user } = useAuth();

  const role = user?.role;
  const canStop = ["owner", "garagiste"].includes(role);
  const canValidate = ["owner", "garagiste"].includes(role);
  const canSchedule = ["transporter"].includes(role);
  const canPickup = ["transporter"].includes(role);
  const canDeliver = ["transporter", "sorting-center"].includes(role);

  // Convert Neo4j LocalDateTime object to string
  const formatTs = ts => {
    if (!ts) return "";
    if (typeof ts === "string") return ts;
    if (typeof ts === "object") {
      const yyyy = ts.year;
      const mm = String(ts.month).padStart(2, "0");
      const dd = String(ts.day).padStart(2, "0");
      const hh = String(ts.hour).padStart(2, "0");
      const mi = String(ts.minute).padStart(2, "0");
      return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
    }
    return String(ts);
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

  events.sort((a, b) => {
    const ta = formatTs(a.timestamp);
    const tb = formatTs(b.timestamp);
    return ta.localeCompare(tb);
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
                  <div><strong>{ev.type}</strong></div>
                  <div className="ts">{ts}</div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <div className="button-row">
        <button className="btn" disabled={!canStop} onClick={() => action("stop-service")}>Stop Service</button>
        <button className="btn" disabled={!canValidate} onClick={() => action("validate-owner")}>Validate Owner</button>
        <button className="btn" disabled={!canSchedule} onClick={() => action("schedule-pickup")}>Schedule Pickup</button>
        <button className="btn" disabled={!canPickup} onClick={() => action("confirm-pickup")}>Confirm Pickup</button>
        <button className="btn btn-primary" disabled={!canDeliver} onClick={() => action("confirm-delivery")}>Confirm Delivery</button>
      </div>
    </>
  );
}
