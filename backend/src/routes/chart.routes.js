import express from "express";
import { authenticateToken } from "../middlewares/auth.middlewares.js";
import { getChartData } from "../controllers/chart.controller.js";

const router = express.Router();

router.get("/", authenticateToken, getChartData);

export default router;
