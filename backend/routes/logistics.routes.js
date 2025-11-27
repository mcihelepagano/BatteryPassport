import express from "express";
import * as controller from "../controllers/logistics.controller.js";
import { requireRole } from "../auth.js";

const router = express.Router();

// Workflow steps for a given battery id
router.post(
  "/:id/stop-service",
  requireRole(["owner", "garagiste"]),
  controller.stopService
);
router.post(
  "/:id/validate-owner",
  requireRole(["owner", "garagiste"]),
  controller.validateOwner
);
router.post(
  "/:id/schedule-pickup",
  requireRole(["transporter"]),
  controller.schedulePickup
);
router.post(
  "/:id/confirm-pickup",
  requireRole(["transporter"]),
  controller.confirmPickup
);
router.post(
  "/:id/confirm-delivery",
  requireRole(["transporter", "sorting-center"]),
  controller.confirmDelivery
);

// Transporter dashboard
router.get(
  "/transporter/:transporterId",
  requireRole(["transporter", "coordinator"]),
  controller.getTransferOrdersForTransporter
);

export default router;
