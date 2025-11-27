import { getSession } from "../neo4j.js";

export const addEvent = async (batteryId, type) => {
  const s = getSession();
  const result = await s.run(
    `MATCH (b:BatteryInstance {id:$id})-[:HAS_TRANSFER_ORDER]->(to)
     CREATE (ev:LogisticEvent {
       id: randomUUID(),
       type: $type,
       timestamp: datetime()
     })
     MERGE (to)-[:HAS_EVENT]->(ev)
     RETURN ev`,
    { id: batteryId, type }
  );
  await s.close();
  if (!result.records.length) return null;
  return result.records[0].get("ev").properties;
};

export const getTransferOrdersForTransporter = async (transporterId) => {
  const s = getSession();
  const result = await s.run(
    `MATCH (to:TransferOrder)-[:ASSIGNED_TO]->(t:Transporter {id:$tid})
     OPTIONAL MATCH (b:BatteryInstance)-[:HAS_TRANSFER_ORDER]->(to)
     OPTIONAL MATCH (to)-[:HAS_EVENT]->(ev)
     RETURN to, b, collect(ev) AS events`,
    { tid: transporterId }
  );
  await s.close();
  return result.records.map(r => ({
    transferOrder: r.get("to")?.properties,
    battery: r.get("b")?.properties,
    events: r.get("events")
      .filter(e => e)
      .map(e => e.properties)
  }));
};
