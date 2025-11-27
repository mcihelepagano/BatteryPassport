import * as service from "../services/logistics.service.js";

export const stopService = async (req, res) => {
  try {
    const ev = await service.addEvent(req.params.id, "REQUEST_CREATED");
    res.json(ev);
  } catch (err) {
    console.error("stopService error", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const validateOwner = async (req, res) => {
  try {
    const ev = await service.addEvent(req.params.id, "OWNER_VALIDATION");
    res.json(ev);
  } catch (err) {
    console.error("validateOwner error", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const schedulePickup = async (req, res) => {
  try {
    const ev = await service.addEvent(req.params.id, "PICKUP_SCHEDULED");
    res.json(ev);
  } catch (err) {
    console.error("schedulePickup error", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const confirmPickup = async (req, res) => {
  try {
    const ev = await service.addEvent(req.params.id, "PICKUP_CONFIRMED");
    res.json(ev);
  } catch (err) {
    console.error("confirmPickup error", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const confirmDelivery = async (req, res) => {
  try {
    const ev = await service.addEvent(req.params.id, "DELIVERED");
    res.json(ev);
  } catch (err) {
    console.error("confirmDelivery error", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getTransferOrdersForTransporter = async (req, res) => {
  try {
    const data = await service.getTransferOrdersForTransporter(req.params.transporterId);
    res.json(data);
  } catch (err) {
    console.error("getTransferOrdersForTransporter error", err);
    res.status(500).json({ error: "Internal server error" });
  }
};
