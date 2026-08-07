import pool from "../db/mysql.js";

export async function getIncome(req, res) {
  try {
    const userId = req.user?.userId;
    const month = Number(req.query.month);
    const year = Number(req.query.year);

    if (!userId) return res.status(401).json({ message: "Not authenticated" });
    if (!Number.isInteger(month) || month < 0 || month > 11)
      return res.status(400).json({ message: "Invalid month" });
    if (!Number.isInteger(year) || year < 2000)
      return res.status(400).json({ message: "Invalid year" });

    const [rows] = await pool.query(
      "SELECT id, month, year, budget, job_income, business_income, other_income FROM incomes WHERE user_id = ? AND month = ? AND year = ? LIMIT 1",
      [userId, month, year]
    );

    if (!rows[0]) {
      return res.json({ message: "ok", entry: null });
    }

    const row = rows[0];
    return res.json({
      message: "ok",
      entry: {
        id: row.id,
        month: row.month,
        year: row.year,
        budget: Number(row.budget),
        jobIncome: Number(row.job_income),
        businessIncome: Number(row.business_income),
        otherIncome: Number(row.other_income),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }
    });
  } catch (err) {
    console.error("get income:", err);
    return res.status(500).json({ message: "Failed to fetch" });
  }
}

export async function saveIncome(req, res) {
  try {
    const userId = req.user?.userId;
    const { month, year, budget, jobIncome, businessIncome, otherIncome } = req.body;

    if (!userId) return res.status(401).json({ message: "Not authenticated" });
    if (!Number.isInteger(Number(month)) || Number(month) < 0 || Number(month) > 11)
      return res.status(400).json({ message: "Invalid month" });
    if (!Number.isInteger(Number(year)) || Number(year) < 2000)
      return res.status(400).json({ message: "Invalid year" });

    const m = Number(month);
    const y = Number(year);
    const b = Number(budget) || 0;
    const job = Number(jobIncome) || 0;
    const business = Number(businessIncome) || 0;
    const other = Number(otherIncome) || 0;

    await pool.query(
      `INSERT INTO incomes (user_id, month, year, budget, job_income, business_income, other_income)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         budget = VALUES(budget),
         job_income = VALUES(job_income),
         business_income = VALUES(business_income),
         other_income = VALUES(other_income)`,
      [userId, m, y, b, job, business, other]
    );

    const [rows] = await pool.query(
      "SELECT id, month, year, budget, job_income, business_income, other_income, created_at, updated_at FROM incomes WHERE user_id = ? AND month = ? AND year = ? LIMIT 1",
      [userId, m, y]
    );

    const row = rows[0];
    const entry = row
      ? {
          id: row.id,
          month: row.month,
          year: row.year,
          budget: Number(row.budget),
          jobIncome: Number(row.job_income),
          businessIncome: Number(row.business_income),
          otherIncome: Number(row.other_income),
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        }
      : null;

    return res.json({
      message: "Saved",
      entry,
    });
  } catch (err) {
    console.error("save income:", err);
    return res.status(500).json({ message: "Failed to save" });
  }
}
