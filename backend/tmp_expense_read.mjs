import pool from './src/db/mysql.js';

(async () => {
  try {
    const [rows] = await pool.query('SELECT id, expenses_json, JSON_TYPE(expenses_json) AS json_type FROM expenses ORDER BY id DESC LIMIT 5');
    console.log('ROWS', JSON.stringify(rows, null, 2));
    for (const row of rows) {
      console.log('ROW TYPE', typeof row.expenses_json, row.expenses_json);
      if (typeof row.expenses_json === 'string') {
        try {
          console.log('PARSED', JSON.parse(row.expenses_json));
        } catch (err) {
          console.error('PARSE_ERR', err.message);
        }
      }
    }
  } catch (err) {
    console.error('ERR', err.message, err);
  } finally {
    await pool.end();
  }
})();
