import express from "express";
import * as controller from "../controllers/logistics.controller.js";

const router = express.Router();

// Workflow steps for a given battery id
router.post("/:id/stop-service", controller.stopService);
router.post("/:id/validate-owner", controller.validateOwner);
router.post("/:id/schedule-pickup", controller.schedulePickup);
router.post("/:id/confirm-pickup", controller.confirmPickup);
router.post("/:id/confirm-delivery", controller.confirmDelivery);

// Transporter dashboard
router.get("/transporter/:transporterId", controller.getTransferOrdersForTransporter);

export default router;
