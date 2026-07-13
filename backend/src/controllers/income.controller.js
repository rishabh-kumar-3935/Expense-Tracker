import pool from "../db/mysql.js";

function parseAmount(value) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : 0;
}

export async function getIncome(req, res) {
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
    const [rows] = await pool.query(
      "SELECT id, user_id, month, year, budget, job_income, business_income, other_income, created_at, updated_at FROM incomes WHERE user_id = ? AND month = ? AND year = ? LIMIT 1",
      [userId, month, year]
    );

    const entry = rows[0]
      ? {
          id: rows[0].id,
          month: rows[0].month,
          year: rows[0].year,
          budget: Number(rows[0].budget),
          jobIncome: Number(rows[0].job_income),
          businessIncome: Number(rows[0].business_income),
          otherIncome: Number(rows[0].other_income),
          createdAt: rows[0].created_at,
          updatedAt: rows[0].updated_at,
        }
      : null;
    return res.json({ message: "Income entry fetched successfully.", entry });

  } catch (error) {
    console.error("Get income error:", error);
    return res.status(500).json({ message: "Unable to fetch income data.", error: error.message });
  }
}

export async function saveIncome(req, res) {
  const userId = req.user?.userId;

  const { month, year, budget, jobIncome, businessIncome, otherIncome } = req.body;

  if (!userId) {
    return res.status(401).json({ message: "Authentication required." });
  }

  if (!Number.isInteger(Number(month)) || Number(month) < 0 || Number(month) > 11) {
    return res.status(400).json({ message: "Month must be between 0 and 11." });
  }

  if (!Number.isInteger(Number(year)) || Number(year) < 2000) {
    return res.status(400).json({ message: "Year must be a valid 4-digit year." });
  }

  try {
    const normalizedMonth = Number(month);
    const normalizedYear = Number(year);
    const normalizedBudget = parseAmount(budget);
    const normalizedJobIncome = parseAmount(jobIncome);
    const normalizedBusinessIncome = parseAmount(businessIncome);
    const normalizedOtherIncome = parseAmount(otherIncome);

    const [result] = await pool.query(
      `INSERT INTO incomes (user_id, month, year, budget, job_income, business_income, other_income)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         budget = VALUES(budget),
         job_income = VALUES(job_income),
         business_income = VALUES(business_income),
         other_income = VALUES(other_income)`,
      [
        userId,
        normalizedMonth,
        normalizedYear,
        normalizedBudget,
        normalizedJobIncome,
        normalizedBusinessIncome,
        normalizedOtherIncome,
      ]
    );
     

    const [rows] = await pool.query(
      "SELECT id, user_id, month, year, budget, job_income, business_income, other_income, created_at, updated_at FROM incomes WHERE user_id = ? AND month = ? AND year = ? LIMIT 1",
      [userId, normalizedMonth, normalizedYear]
    );

    const entry = rows[0]
      ? {
          id: rows[0].id,
          month: rows[0].month,
          year: rows[0].year,
          budget: Number(rows[0].budget),
          jobIncome: Number(rows[0].job_income),
          businessIncome: Number(rows[0].business_income),
          otherIncome: Number(rows[0].other_income),
          createdAt: rows[0].created_at,
          updatedAt: rows[0].updated_at,
        }
      : null;

    return res.status(result.insertId ? 201 : 200).json({
      message: "Income entry saved successfully.",
      entry,
    });
  } catch (error) {
    console.error("Save income error:", error);
    return res.status(500).json({ message: "Unable to save income data.", error: error.message });
  }
}
