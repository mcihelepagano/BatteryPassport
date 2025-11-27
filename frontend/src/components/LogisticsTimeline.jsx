import React, { useEffect, useState } from "react";

export default function LogisticsTimeline({ id }) {
  const [data, setData] = useState(null);

  // Load logistics data
  const load = () => {
    fetch(`/battery/${id}/logistics`)
      .then(r => r.json())
      .then(setData)
      .catch(err => console.error("Logistics fetch error:", err));
  };

  useEffect(() => {
    load();
  }, [id]);

  // Trigger workflow step
  const action = async step => {
    await fetch(`/logistics/${id}/${step}`, { method: "POST" });
    load();
  };

  if (!data) return <p>Loading timeline...</p>;

  // ----------------------------
  //  DEDUPLICATION + SORTING
  // ----------------------------

  let events = data.events || [];

  // Remove event objects that are null or malformed
  events = events.filter(ev => ev && ev.type);

  // Convert Neo4j LocalDateTime object → string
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

  // Sort events by timestamp
  events.sort((a, b) => {
    const ta = formatTs(a.timestamp);
    const tb = formatTs(b.timestamp);
    return ta.localeCompare(tb);
  });

  // Deduplicate by: type + timestamp
  const uniqueEvents = [];
  const seen = new Set();
  for (const ev of events) {
    const key = `${ev.type}-${formatTs(ev.timestamp)}`;
    if (!seen.has(key)) {
      seen.add(key);
      uniqueEvents.push(ev);
    }
  }

  // ----------------------------

  return (
    <>
      <div className="card-title">Logistics Timeline</div>

      {!data.transferOrder ? (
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
        <button className="btn" onClick={() => action("stop-service")}>Stop</button>
        <button className="btn" onClick={() => action("validate-owner")}>Owner OK</button>
        <button className="btn" onClick={() => action("schedule-pickup")}>Schedule</button>
        <button className="btn" onClick={() => action("confirm-pickup")}>Pickup</button>
        <button className="btn btn-primary" onClick={() => action("confirm-delivery")}>Deliver</button>
      </div>
    </>
  );
}
