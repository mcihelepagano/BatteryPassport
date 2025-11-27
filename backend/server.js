import express from "express";
import cors from "cors";
import batteryRoutes from "./routes/battery.routes.js";
import logisticsRoutes from "./routes/logistics.routes.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/battery", batteryRoutes);
app.use("/logistics", logisticsRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});
