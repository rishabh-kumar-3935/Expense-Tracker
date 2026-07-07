import React, { useEffect, useMemo, useState } from 'react'
import { readIncomeData } from '../utils/financeStorage'

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const years = [2024, 2025, 2026]

const sampleIncomes = [
  { id: 1, source: 'Salary', amount: 4200, date: '2026-06-05' },
  { id: 2, source: 'Freelance', amount: 950, date: '2026-06-12' },
  { id: 3, source: 'Bonus', amount: 600, date: '2026-05-25' },
  { id: 4, source: 'Salary', amount: 4200, date: '2026-05-05' },
  { id: 5, source: 'Gift', amount: 300, date: '2026-04-18' },
]

const sampleExpenses = [
  { id: 1, category: 'Rent', amount: 1200, date: '2026-06-02' },
  { id: 2, category: 'Groceries', amount: 420, date: '2026-06-04' },
  { id: 3, category: 'Utilities', amount: 185, date: '2026-06-10' },
  { id: 4, category: 'Dining Out', amount: 215, date: '2026-06-18' },
  { id: 5, category: 'Transport', amount: 95, date: '2026-06-20' },
  { id: 6, category: 'Subscriptions', amount: 45, date: '2026-06-22' },
  { id: 7, category: 'Entertainment', amount: 160, date: '2026-05-14' },
  { id: 8, category: 'Groceries', amount: 410, date: '2026-05-08' },
]

function Home() {
  const today = new Date()
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth())
  const [selectedYear, setSelectedYear] = useState(today.getFullYear())
  const [monthlyBudget, setMonthlyBudget] = useState(5000)
  const [savedEntry, setSavedEntry] = useState(null)

  const monthLabel = months[selectedMonth]

  useEffect(() => {
    const entry = readIncomeData(selectedMonth, selectedYear)

    if (entry) {
      setSavedEntry(entry)
      setMonthlyBudget(entry.budget ?? 5000)
    } else {
      setSavedEntry(null)
      setMonthlyBudget(5000)
    }
  }, [selectedMonth, selectedYear])

  const filteredIncome = useMemo(() => {
    if (savedEntry) {
      return [
        { id: 'job', source: 'Job income', amount: Number(savedEntry.jobIncome || 0), date: `${selectedYear}-${selectedMonth + 1}-01` },
        { id: 'business', source: 'Business income', amount: Number(savedEntry.businessIncome || 0), date: `${selectedYear}-${selectedMonth + 1}-01` },
        { id: 'other', source: 'Other income', amount: Number(savedEntry.otherIncome || 0), date: `${selectedYear}-${selectedMonth + 1}-01` },
      ]
    }

    return sampleIncomes.filter((item) => {
      const date = new Date(item.date)
      return date.getMonth() === selectedMonth && date.getFullYear() === selectedYear
    })
  }, [selectedMonth, selectedYear, savedEntry])

  const filteredExpenses = useMemo(() => {
    return sampleExpenses.filter((item) => {
      const date = new Date(item.date)
      return date.getMonth() === selectedMonth && date.getFullYear() === selectedYear
    })
  }, [selectedMonth, selectedYear])

  const monthlyIncome = useMemo(
    () => filteredIncome.reduce((sum, item) => sum + item.amount, 0),
    [filteredIncome],
  )

  const totalExpense = useMemo(
    () => filteredExpenses.reduce((sum, item) => sum + item.amount, 0),
    [filteredExpenses],
  )

  const currentSaving = monthlyIncome - totalExpense
  const remainingBudget = monthlyBudget - totalExpense

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-28 pb-16 px-4 md:px-10">
      <div className="max-w-6xl mx-auto">
        <div className="mb-10 rounded-[2rem] border border-white/10 bg-zinc-900/60 p-6 shadow-[0_25px_80px_rgba(0,0,0,0.45)]">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">Monthly Budget Dashboard</h1>
              <p className="mt-2 text-sm text-zinc-400 max-w-2xl">
                Select a month and year to view income, expenses, savings, and remaining budget for that period.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="space-y-2 text-xs uppercase tracking-[0.3em] text-zinc-400">
                Month
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  className="w-full rounded-2xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none focus:border-green-500"
                >
                  {months.map((monthName, index) => (
                    <option key={monthName} value={index}>
                      {monthName}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-2 text-xs uppercase tracking-[0.3em] text-zinc-400">
                Year
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="w-full rounded-2xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none focus:border-green-500"
                >
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-2 text-xs uppercase tracking-[0.3em] text-zinc-400">
                Monthly budget
                <input
                  type="number"
                  value={monthlyBudget}
                  onChange={(e) => setMonthlyBudget(Number(e.target.value))}
                  className="w-full rounded-2xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none focus:border-green-500"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-4 mb-8">
          <div className="rounded-[1.75rem] border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
            <p className="text-sm uppercase text-zinc-400 tracking-[0.3em]">Income</p>
            <p className="mt-4 text-3xl font-bold text-emerald-400">₹{monthlyIncome.toLocaleString('en-IN')}</p>
            <p className="mt-2 text-sm text-zinc-500">Total monthly income</p>
          </div>
          <div className="rounded-[1.75rem] border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
            <p className="text-sm uppercase text-zinc-400 tracking-[0.3em]">Expense</p>
            <p className="mt-4 text-3xl font-bold text-rose-400">₹{totalExpense.toLocaleString('en-IN')}</p>
            <p className="mt-2 text-sm text-zinc-500">Total expense this month</p>
          </div>
          <div className="rounded-[1.75rem] border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
            <p className="text-sm uppercase text-zinc-400 tracking-[0.3em]">Saving</p>
            <p className="mt-4 text-3xl font-bold text-sky-400">₹{currentSaving.toLocaleString('en-IN')}</p>
            <p className="mt-2 text-sm text-zinc-500">Income minus expense</p>
          </div>
          <div className="rounded-[1.75rem] border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
            <p className="text-sm uppercase text-zinc-400 tracking-[0.3em]">Remaining</p>
            <p className="mt-4 text-3xl font-bold text-yellow-300">₹{remainingBudget.toLocaleString('en-IN')}</p>
            <p className="mt-2 text-sm text-zinc-500">Remaining budget</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-[2rem] border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Income details</h2>
              <span className="text-sm text-zinc-500">{monthLabel} {selectedYear}</span>
            </div>
            <div className="mt-6 space-y-4">
              {filteredIncome.length > 0 ? (
                filteredIncome.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-3xl
                  border border-white/5 bg-black/20 p-4">
                    <div>
                      <p className="font-semibold">{item.source}</p>
                      <p className="text-xs text-zinc-500">{new Date(item.date).toLocaleDateString()}</p>
                    </div>
                    <p className="text-sm font-bold text-emerald-400">+₹{item.amount.toLocaleString('en-IN')}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-zinc-500">No income records found for this month.</p>
              )}
            </div>
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Expense details</h2>
              <span className="text-sm text-zinc-500">{monthLabel} {selectedYear}</span>
            </div>
            <div className="mt-6 space-y-4">
              {filteredExpenses.length > 0 ? (
                filteredExpenses.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-3xl border border-white/5 bg-black/20 p-4">
                    <div>
                      <p className="font-semibold">{item.category}</p>
                      <p className="text-xs text-zinc-500">{new Date(item.date).toLocaleDateString()}</p>
                    </div>
                    <p className="text-sm font-bold text-rose-400">-₹{item.amount.toLocaleString('en-IN')}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-zinc-500">No expenses recorded for this month.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default Home
