import { saveExpense } from './src/controllers/expense.controller.js';
import pool from './src/db/mysql.js';

const req = {
  user: { userId: 1 },
  body: {
    month: 6,
    year: 2026,
    budget: 100,
    expenses: [
      { id: 1, category: 'Test', amount: 100, date: '2026-07-01' }
    ]
  }
};

const res = {
  status(code) {
    this.code = code;
    return this;
  },
  json(payload) {
    console.log('RESPONSE', this.code || 200, JSON.stringify(payload, null, 2));
    return payload;
  }
};

saveExpense(req, res)
  .then(() => pool.end())
  .catch((err) => { console.error('ERROR', err); pool.end(); });
