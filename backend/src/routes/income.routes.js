import express from "express";
import { authenticateToken } from "../middlewares/auth.middlewares.js";
import { getIncome, saveIncome } from "../controllers/income.controller.js";

const router = express.Router();

router.get("/", authenticateToken, getIncome);
router.post("/", authenticateToken, saveIncome);

export default router;
