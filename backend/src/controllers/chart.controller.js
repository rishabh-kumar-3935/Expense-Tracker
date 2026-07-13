import pool from "../db/mysql.js";

export async function getChartData(req, res) {
  const userId = req.user?.userId;
  const month = Number(req.query.month);
  const year = Number(req.query.year);

  if (!userId) {
    return res.status(401).json({ message: "Authentication required." });
  }

  if (!Number.isInteger(month) || month < 0 || month > 11) {
    return res.status(400).json({ message: "Month must be between 0 and 11." });
  }

  if (!Number.isInteger(year) || year < 2000) {
    return res.status(400).json({ message: "Year must be a valid 4-digit year." });
  }

  try {
    const [incomeRows] = await pool.query(
      "SELECT budget, job_income, business_income, other_income FROM incomes WHERE user_id = ? AND month = ? AND year = ? LIMIT 1",
      [userId, month, year]
    );

    const [expenseRows] = await pool.query(
      "SELECT budget, expenses_json FROM expenses WHERE user_id = ? AND month = ? AND year = ? LIMIT 1",
      [userId, month, year]
    );

    const incomeEntry = incomeRows[0]
      ? {
          budget: Number(incomeRows[0].budget),
          jobIncome: Number(incomeRows[0].job_income),
          businessIncome: Number(incomeRows[0].business_income),
          otherIncome: Number(incomeRows[0].other_income),
        }
      : null;

    const expenseEntry = expenseRows[0]
      ? {
          budget: Number(expenseRows[0].budget),
          expenses: expenseRows[0].expenses_json
            ? typeof expenseRows[0].expenses_json === 'string'
              ? JSON.parse(expenseRows[0].expenses_json)
              : expenseRows[0].expenses_json
            : [],
        }
      : null;

    return res.json({
      message: "Chart data fetched successfully.",
      income: incomeEntry,
      expense: expenseEntry,
    });
  } catch (error) {
    console.error("Get chart data error:", error);
    return res.status(500).json({ message: "Unable to fetch chart data.", error: error.message });
  }
}
