import express from "express";
import { randomUUID } from "crypto";

// Demo users and roles (replace with real identity provider in production)
const users = [
  { username: "owner", password: "owner", role: "owner" },
  { username: "garagiste", password: "garage", role: "garagiste" },
  { username: "transporter", password: "transport", role: "transporter" },
  { username: "sorting-center", password: "dest", role: "sorting-center" },
  { username: "coordinator", password: "coord", role: "coordinator" }
];

// In-memory token store: token -> user
const sessions = new Map();

const parseToken = (req) => {
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) return null;
  return auth.slice("Bearer ".length).trim();
};

export const requireAuth = (req, res, next) => {
  const token = parseToken(req);
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  req.user = sessions.get(token);
  req.token = token;
  next();
};

export const requireRole = (roles = []) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: "Unauthorized" });
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: "Forbidden" });
  }
  next();
};

export const authRouter = express.Router();

authRouter.post("/login", (req, res) => {
  const { username, password } = req.body || {};
  const user = users.find(
    (u) => u.username === username && u.password === password
  );
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const token = randomUUID();
  sessions.set(token, { username: user.username, role: user.role });

  res.json({ token, username: user.username, role: user.role });
});

authRouter.post("/logout", requireAuth, (req, res) => {
  if (req.token) sessions.delete(req.token);
  res.json({ success: true });
});

authRouter.get("/me", requireAuth, (req, res) => {
  res.json({ username: req.user.username, role: req.user.role });
});
