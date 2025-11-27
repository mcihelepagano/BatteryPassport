import { getSession } from "../neo4j.js";
import neo4j from "neo4j-driver";

/* ---------------------------------------------------------
   Helpers: convert Neo4j integers into normal JS numbers
--------------------------------------------------------- */
const toNumber = (value) => {
  if (neo4j.isInt(value)) return value.toNumber();
  return value;
};

const normalize = (obj) => {
  if (!obj) return obj;
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    out[k] = neo4j.isInt(v) ? v.toNumber() : v;
  }
  return out;
};

/* ---------------------------------------------------------
   GET ALL BATTERIES (unique, correct status)
--------------------------------------------------------- */
export const getAllBatteries = async () => {
  const s = getSession();
  const result = await s.run(
    `
    MATCH (b:BatteryInstance)
    OPTIONAL MATCH (b)-[:CURRENT_STATUS]->(ls:LifecycleStatus)
    RETURN DISTINCT b.id AS id, ls.name AS status
    ORDER BY id
    `
  );
  await s.close();

  return result.records.map(r => ({
    id: r.get("id"),
    status: r.get("status")
  }));
};

/* ---------------------------------------------------------
   GET BATTERY BY ID (minimal passport info)
--------------------------------------------------------- */
export const getBatteryById = async (id) => {
  const s = getSession();
  const result = await s.run(
    `
    MATCH (b:BatteryInstance {id:$id})
    OPTIONAL MATCH (b)-[:CURRENT_STATUS]->(ls:LifecycleStatus)
    OPTIONAL MATCH (b)-[:HAS_TRANSFER_ORDER]->(to)
    RETURN b, ls, to
    `,
    { id }
  );
  await s.close();

  if (!result.records.length) return null;

  const r = result.records[0];

  return {
    ...normalize(r.get("b").properties),
    status: r.get("ls")?.properties?.name || "Unknown",
    transferOrder: r.get("to") ? normalize(r.get("to").properties) : null
  };
};

/* ---------------------------------------------------------
   MODEL + CHEMISTRY + FOOTPRINT + COMPOSITION
--------------------------------------------------------- */
export const getBatteryModel = async (id) => {
  const s = getSession();
  const result = await s.run(
    `
    MATCH (b:BatteryInstance {id:$id})<-[:HAS_BATTERY_INSTANCE]-(m:Model)
    OPTIONAL MATCH (m)-[:HAS_CARBON_FOOTPRINT]->(cf)
    OPTIONAL MATCH (m)-[:HAS_CIRCULARITY]->(circ)
    OPTIONAL MATCH (m)-[:HAS_STATIC_PERFORMANCE]->(sp)
    OPTIONAL MATCH (m)-[:HAS_STATIC_DURABILITY]->(sd)
    OPTIONAL MATCH (m)-[:HAS_COMPOSITION]->(comp)
    OPTIONAL MATCH (comp)-[:HAS_ANODE]->(an)
    OPTIONAL MATCH (comp)-[:HAS_CATHODE]->(ca)
    OPTIONAL MATCH (comp)-[:HAS_ELECTROLYTE]->(el)
    OPTIONAL MATCH (m)-[:HAS_CERTIFICATION]->(cert)
    RETURN m, cf, circ, sp, sd, comp, an, ca, el, collect(DISTINCT cert) AS certs
    `,
    { id }
  );
  await s.close();

  if (!result.records.length) return null;

  const r = result.records[0];

  return {
    model: normalize(r.get("m")?.properties),
    carbonFootprint: normalize(r.get("cf")?.properties),
    circularity: normalize(r.get("circ")?.properties),
    staticPerformance: normalize(r.get("sp")?.properties),
    staticDurability: normalize(r.get("sd")?.properties),
    composition: normalize(r.get("comp")?.properties),
    anode: normalize(r.get("an")?.properties),
    cathode: normalize(r.get("ca")?.properties),
    electrolyte: normalize(r.get("el")?.properties),
    certifications: r.get("certs").map(c => normalize(c.properties))
  };
};

/* ---------------------------------------------------------
   DYNAMIC PERFORMANCE + DYNAMIC DURABILITY
--------------------------------------------------------- */
export const getPerformance = async (id) => {
  const s = getSession();
  const result = await s.run(
    `
    MATCH (b:BatteryInstance {id:$id})
    OPTIONAL MATCH (b)-[:HAS_DYNAMIC_PERFORMANCE]->(dp)
    OPTIONAL MATCH (b)-[:HAS_DYNAMIC_DURABILITY]->(dd)
    RETURN dp, dd
    `,
    { id }
  );
  await s.close();

  if (!result.records.length) return {};

  const r = result.records[0];

  return {
       performance: normalize(r.get("dp")?.properties || null),
       durability: normalize(r.get("dd")?.properties || null)
  };
};

/* ---------------------------------------------------------
   PACK → MODULES → CELLS HIERARCHY
--------------------------------------------------------- */
export const getHierarchy = async (id) => {
  const s = getSession();
  const result = await s.run(
    `
    MATCH (b:BatteryInstance {id:$id})-[:HAS_PACK]->(p)
    OPTIONAL MATCH (p)-[:HAS_MODULE]->(m)
    OPTIONAL MATCH (m)-[:HAS_CELL]->(c)
    RETURN p, collect(DISTINCT m) AS modules, collect(DISTINCT c) AS cells
    `,
    { id }
  );
  await s.close();

  if (!result.records.length) return {};

  const r = result.records[0];

  return {
    pack: normalize(r.get("p")?.properties || null),
    modules: r.get("modules").map(m => normalize(m.properties)),
    cells: r.get("cells").map(c => normalize(c.properties))
  };
};

/* ---------------------------------------------------------
   LOGISTICS (Transfer Order + Events)
--------------------------------------------------------- */
export const getLogistics = async (id) => {
  const s = getSession();
  const result = await s.run(
    `
    MATCH (b:BatteryInstance {id:$id})-[:HAS_TRANSFER_ORDER]->(to)
    WITH to
    OPTIONAL MATCH (to)-[:HAS_EVENT]->(ev)
    WITH to, collect(DISTINCT ev) AS events
    RETURN to, events
    `,
    { id }
  );
  await s.close();

  if (!result.records.length) return {};

  const r = result.records[0];

  return {
    transferOrder: r.get("to") ? normalize(r.get("to").properties) : null,
    events: r.get("events")
    .filter(Boolean)
    .map(e => ({
      ...e.properties,
      timestamp: e.properties.timestamp?.toString()
    }))
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
  };
};
