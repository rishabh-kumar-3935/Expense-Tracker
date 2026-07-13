import express from "express";
import { authenticateToken } from "../middlewares/auth.middlewares.js";
import { getExpense, saveExpense } from "../controllers/expense.controller.js";

const router = express.Router();

router.get("/", authenticateToken, getExpense);
router.post("/", authenticateToken, saveExpense);

export default router;
