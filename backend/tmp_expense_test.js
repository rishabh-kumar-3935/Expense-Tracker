const email = `testuser${Date.now()}@example.com`;
const username = `testuser${Date.now()}`;

async function main() {
  try {
    const signupRes = await fetch('http://localhost:5000/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: 'Test User', email, username, password: 'TestPass123' }),
    });
    const signupBody = await signupRes.text();
    console.log('SIGNUP', signupRes.status, signupBody);

    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'TestPass123' }),
    });
    const loginJson = await loginRes.json();
    console.log('LOGIN', loginRes.status, loginJson);

    const token = loginJson.token;
    if (!token) {
      console.error('No token returned.');
      return;
    }

    const expensePostRes = await fetch('http://localhost:5000/api/expense', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        month: 6,
        year: 2026,
        budget: 1000,
        expenses: [{ id: 1, category: 'Test', amount: 100, date: '2026-07-01' }],
      }),
    });
    const expensePostJson = await expensePostRes.text();
    console.log('EXPENSE_POST', expensePostRes.status, expensePostJson);
  } catch (err) {
    console.error(err);
  }
}

main();