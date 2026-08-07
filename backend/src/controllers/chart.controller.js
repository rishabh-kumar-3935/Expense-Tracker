import pool from "../db/mysql.js";

export async function getChartData(req, res) {
  try {
    const userId = req.user?.userId;
    const month = Number(req.query.month);
    const year = Number(req.query.year);

    if (!userId) return res.status(401).json({ message: "Not authenticated" });
    if (!Number.isInteger(month) || month < 0 || month > 11)
      return res.status(400).json({ message: "Invalid month" });
    if (!Number.isInteger(year) || year < 2000)
      return res.status(400).json({ message: "Invalid year" });

    const [incomeRows] = await pool.query(
      "SELECT budget, job_income, business_income, other_income FROM incomes WHERE user_id = ? AND month = ? AND year = ? LIMIT 1",
      [userId, month, year]
    );

    const [expenseRows] = await pool.query(
      "SELECT budget, expenses_json FROM expenses WHERE user_id = ? AND month = ? AND year = ? LIMIT 1",
      [userId, month, year]
    );

    let incomeData = null;
    if (incomeRows[0]) {
      incomeData = {
        budget: Number(incomeRows[0].budget),
        jobIncome: Number(incomeRows[0].job_income),
        businessIncome: Number(incomeRows[0].business_income),
        otherIncome: Number(incomeRows[0].other_income),
      };
    }

    let expenseData = null;
    if (expenseRows[0]) {
      let expenses = [];
      try {
        expenses = typeof expenseRows[0].expenses_json === 'string' 
          ? JSON.parse(expenseRows[0].expenses_json)
          : expenseRows[0].expenses_json;
      } catch (e) {
        expenses = [];
      }

      expenseData = {
        budget: Number(expenseRows[0].budget),
        expenses,
      };
    }

    return res.json({
      message: "ok",
      income: incomeData,
      expense: expenseData,
    });
  } catch (err) {
    console.error("chart data:", err);
    return res.status(500).json({ message: "Failed to fetch" });
  }
}
