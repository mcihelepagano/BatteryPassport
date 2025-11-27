import * as service from "../services/battery.service.js";

export const getAllBatteries = async (req, res) => {
  try {
    const { status } = req.query;
    const data = await service.getAllBatteries(status);
    res.json(data);
  } catch (err) {
    console.error("getAllBatteries error", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getBatteryById = async (req, res) => {
  try {
    const data = await service.getBatteryById(req.params.id);
    if (!data) return res.status(404).json({ error: "Battery not found" });
    res.json(data);
  } catch (err) {
    console.error("getBatteryById error", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getBatteryModel = async (req, res) => {
  try {
    const data = await service.getBatteryModel(req.params.id);
    res.json(data);
  } catch (err) {
    console.error("getBatteryModel error", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getBatteryPerformance = async (req, res) => {
  try {
    const data = await service.getPerformance(req.params.id);
    res.json(data);
  } catch (err) {
    console.error("getBatteryPerformance error", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getBatteryHierarchy = async (req, res) => {
  try {
    const data = await service.getHierarchy(req.params.id);
    res.json(data);
  } catch (err) {
    console.error("getBatteryHierarchy error", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getBatteryLogistics = async (req, res) => {
  try {
    const data = await service.getLogistics(req.params.id);
    res.json(data);
  } catch (err) {
    console.error("getBatteryLogistics error", err);
    res.status(500).json({ error: "Internal server error" });
  }
};
