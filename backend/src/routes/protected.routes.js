import express from "express";
import { authenticateToken } from "../middlewares/auth.middlewares.js";

const router = express.Router();

router.get("/me", authenticateToken, (req, res) => {
  const user = req.user;
  return res.json({ message: "Protected route access granted.", user });
});

export default router;
