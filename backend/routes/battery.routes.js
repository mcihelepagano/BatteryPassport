import express from "express";
import * as controller from "../controllers/battery.controller.js";

const router = express.Router();

// List all batteries (optionally filter by status)
router.get("/", controller.getAllBatteries);

// Get full passport of a battery
router.get("/:id", controller.getBatteryById);

// Model & static info
router.get("/:id/model", controller.getBatteryModel);

// Performance & durability
router.get("/:id/performance", controller.getBatteryPerformance);

// Pack -> module -> cell hierarchy
router.get("/:id/hierarchy", controller.getBatteryHierarchy);

// Logistics info (transfer order + events)
router.get("/:id/logistics", controller.getBatteryLogistics);

export default router;
