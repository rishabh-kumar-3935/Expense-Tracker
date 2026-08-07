import pool from "../db/mysql.js";

export async function getExpense(req, res) {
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
      "SELECT id, month, year, budget, expenses_json FROM expenses WHERE user_id = ? AND month = ? AND year = ? LIMIT 1",
      [userId, month, year]
    );

    if (!rows[0]) {
      return res.json({ message: "ok", entry: null });
    }

    const row = rows[0];
    let expenses = [];
    try {
      expenses = typeof row.expenses_json === 'string' ? JSON.parse(row.expenses_json) : row.expenses_json;
    } catch (e) {
      expenses = [];
    }

    return res.json({
      message: "ok",
      entry: {
        id: row.id,
        month: row.month,
        year: row.year,
        budget: Number(row.budget),
        expenses,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }
    });
  } catch (err) {
    console.error("get expense:", err);
    return res.status(500).json({ message: "Failed to fetch" });
  }
}

export async function saveExpense(req, res) {
  try {
    const userId = req.user?.userId;
    const { month, year, budget, expenses } = req.body;

    if (!userId) return res.status(401).json({ message: "Not authenticated" });
    if (!Number.isInteger(Number(month)) || Number(month) < 0 || Number(month) > 11)
      return res.status(400).json({ message: "Invalid month" });
    if (!Number.isInteger(Number(year)) || Number(year) < 2000)
      return res.status(400).json({ message: "Invalid year" });

    const m = Number(month);
    const y = Number(year);
    const b = Number(budget) || 0;

    let parsed = expenses;
    if (typeof parsed === 'string') {
      try {
        parsed = JSON.parse(parsed);
      } catch {
        parsed = [];
      }
    }
    if (!Array.isArray(parsed)) parsed = [];

    const normalized = parsed.map(item => ({
      id: item?.id ?? Date.now(),
      category: String(item?.category ?? "").trim(),
      amount: Number(item?.amount) || 0,
      date: String(item?.date ?? ""),
    }));

    const json = JSON.stringify(normalized);

    await pool.query(
      `INSERT INTO expenses (user_id, month, year, budget, expenses_json)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         budget = VALUES(budget),
         expenses_json = VALUES(expenses_json)`,
      [userId, m, y, b, json]
    );

    const [result] = await pool.query(
      "SELECT id, month, year, budget, expenses_json FROM expenses WHERE user_id = ? AND month = ? AND year = ? LIMIT 1",
      [userId, m, y]
    );

    const row = result[0];
    let expList = [];
    try {
      expList = typeof row.expenses_json === 'string' ? JSON.parse(row.expenses_json) : row.expenses_json;
    } catch (e) {
      expList = [];
    }

    return res.json({
      message: "Saved",
      entry: {
        id: row.id,
        month: row.month,
        year: row.year,
        budget: Number(row.budget),
        expenses: expList,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }
    });
  } catch (err) {
    console.error("save expense:", err);
    return res.status(500).json({ message: "Failed to save" });
  }
}
