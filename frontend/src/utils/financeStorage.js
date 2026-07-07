const INCOME_PREFIX = 'expense-tracker-income'
const EXPENSE_PREFIX = 'expense-tracker-expense'

const incomeKey = (month, year) => `${INCOME_PREFIX}-${year}-${month}`
const expenseKey = (month, year) => `${EXPENSE_PREFIX}-${year}-${month}`

export const readIncomeData = (month, year) => {
  if (typeof window === 'undefined') return null
  const raw = window.localStorage.getItem(incomeKey(month, year))
  if (!raw) return null

  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export const saveIncomeData = (month, year, data) => {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(incomeKey(month, year), JSON.stringify(data))
}

export const readExpenseData = (month, year) => {
  if (typeof window === 'undefined') return null
  const raw = window.localStorage.getItem(expenseKey(month, year))
  if (!raw) return null

  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export const saveExpenseData = (month, year, data) => {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(expenseKey(month, year), JSON.stringify(data))
}
