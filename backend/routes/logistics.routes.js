import express from "express";
import * as controller from "../controllers/logistics.controller.js";
import { requireRole } from "../auth.js";

const router = express.Router();

// Workflow steps for a given battery id
router.post(
  "/:id/stop-service",
  requireRole(["garagiste"]),
  controller.stopService
);
router.post(
  "/:id/validate-owner",
  requireRole(["owner", "garagiste"]),
  controller.validateOwner
);
router.post(
  "/:id/schedule-pickup",
  requireRole(["garagiste"]),
  controller.schedulePickup
);
router.post(
  "/:id/confirm-pickup",
  requireRole(["garagiste"]),
  controller.confirmPickup
);
router.post(
  "/:id/confirm-delivery",
  requireRole(["sorting-center"]),
  controller.confirmDelivery
);

// Transporter dashboard
router.get(
  "/transporter/:transporterId",
  requireRole(["garagiste", "sorting-center"]),
  controller.getTransferOrdersForTransporter
);

export default router;
