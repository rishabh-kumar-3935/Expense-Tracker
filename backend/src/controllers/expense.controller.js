import pool from "../db/mysql.js";

function parseAmount(value) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : 0;
}

function parseExpenseItems(items) {
  let parsedItems = items
  if (typeof parsedItems === 'string') {
    try {
      parsedItems = JSON.parse(parsedItems)
    } catch (err) {
      return []
    }
  }
  if (!Array.isArray(parsedItems)) return []
  return parsedItems.map((item) => ({
    id: item?.id ?? Date.now(),
    category: String(item?.category ?? "").trim(),
    amount: parseAmount(item?.amount),
    date: String(item?.date ?? ""),
  }))
}

function parseJsonColumn(value) {
  if (!value) return []
  if (typeof value === 'string') {
    try {
      return JSON.parse(value)
    } catch (err) {
      return []
    }
  }
  return value
}

export async function getExpense(req, res) {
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
      "SELECT id, user_id, month, year, budget, expenses_json, created_at, updated_at FROM expenses WHERE user_id = ? AND month = ? AND year = ? LIMIT 1",
      [userId, month, year]
    );

    const entry = rows[0]
      ? {
          id: rows[0].id,
          month: rows[0].month,
          year: rows[0].year,
          budget: Number(rows[0].budget),
          expenses: parseJsonColumn(rows[0].expenses_json),
          createdAt: rows[0].created_at,
          updatedAt: rows[0].updated_at,
        }
      : null;

    return res.json({ message: "Expense entry fetched successfully.", entry });
  } catch (error) {
    console.error("Get expense error:", error);
    return res.status(500).json({ message: "Unable to fetch expense data.", error: error.message });
  }
}

export async function saveExpense(req, res) {
  const userId = req.user?.userId;
  const { month, year, budget, expenses } = req.body;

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
    const normalizedExpenses = parseExpenseItems(expenses);
    const expensesJson = JSON.stringify(normalizedExpenses);

    console.log('saveExpense payload', {
      userId,
      normalizedMonth,
      normalizedYear,
      normalizedBudget,
      expensesType: typeof expenses,
      expenses,
      normalizedExpenses,
      expensesJson,
    });

    const [result] = await pool.query(
      `INSERT INTO expenses (user_id, month, year, budget, expenses_json)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         budget = VALUES(budget),
         expenses_json = VALUES(expenses_json)`,
      [userId, normalizedMonth, normalizedYear, normalizedBudget, expensesJson]
    );

    const [rows] = await pool.query(
      "SELECT id, user_id, month, year, budget, expenses_json, created_at, updated_at FROM expenses WHERE user_id = ? AND month = ? AND year = ? LIMIT 1",
      [userId, normalizedMonth, normalizedYear]
    );

    const entry = rows[0]
      ? {
          id: rows[0].id,
          month: rows[0].month,
          year: rows[0].year,
          budget: Number(rows[0].budget),
          expenses: parseJsonColumn(rows[0].expenses_json),
          createdAt: rows[0].created_at,
          updatedAt: rows[0].updated_at,
        }
      : null;

    return res.status(result.insertId ? 201 : 200).json({
      message: "Expense entry saved successfully.",
      entry,
    });
  } catch (error) {
    console.error("Save expense error:", error);
    return res.status(500).json({ message: "Unable to save expense data.", error: error.message });
  }
}
