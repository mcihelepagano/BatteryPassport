import neo4j from "neo4j-driver";

// Update password & URI to match your local Neo4j instance
const URI = process.env.NEO4J_URI || "neo4j://127.0.0.1:7687";
const USER = process.env.NEO4J_USER || "neo4j";
const PASSWORD = process.env.NEO4J_PASSWORD || "PLM12345";

export const driver = neo4j.driver(URI, neo4j.auth.basic(USER, PASSWORD));

export const getSession = () => driver.session({ database: "batterypassport" });


export const toNumber = (value) => {
  if (neo4j.isInt(value)) return value.toNumber();
  return value;
};

export const normalize = (obj) => {
  if (!obj) return obj;
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (neo4j.isInt(v)) out[k] = v.toNumber();
    else out[k] = v;
  }
  return out;
};
