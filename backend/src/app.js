import express from "express";
import dotenv from "dotenv";
import authRouter from "./routes/auth.routes.js";
import protectedRouter from "./routes/protected.routes.js";
import incomeRouter from "./routes/income.routes.js";
import expenseRouter from "./routes/expense.routes.js";
import chartRouter from "./routes/chart.routes.js";
import cors from "cors";
import { testConnection } from "./db/mysql.js";

dotenv.config();

const app = express();
app.use(express.json());

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use("/api/auth", authRouter);
app.use("/api/protected", protectedRouter);
app.use("/api/income", incomeRouter);
app.use("/api/expense", expenseRouter);
app.use("/api/chart", chartRouter);

app.get("/", async (req, res) => {
  try {
    await testConnection();
    res.json({ message: "MySQL connected successfully" });
  } catch (error) {
    res.status(500).json({
      message: "MySQL connection failed",
      error: error.message,
    });
  }
});

export default app;
