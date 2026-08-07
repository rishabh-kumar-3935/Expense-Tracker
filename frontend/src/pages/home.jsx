import React, { useEffect, useMemo, useState } from 'react'
import axiosInstance from '../api/axios'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const YEARS = [2024, 2025, 2026]

function Home() {
  const today = new Date()
  const [month, setMonth] = useState(today.getMonth())
  const [year, setYear] = useState(today.getFullYear())
  const [budget, setBudget] = useState(5000)
  const [income, setIncome] = useState(null)
  const [expenses, setExpenses] = useState(null)

  useEffect(() => {
    const fetch = async () => {
      try {
        const [inc, exp] = await Promise.all([
          axiosInstance.get('/api/income', { params: { month, year } }),
          axiosInstance.get('/api/expense', { params: { month, year } }),
        ])
        setIncome(inc.data?.entry)
        setExpenses(exp.data?.entry)
        setBudget(inc.data?.entry?.budget ?? 5000)
      } catch (e) {
        setIncome(null)
        setExpenses(null)
      }
    }
    fetch()
  }, [month, year])

  const incomeList = useMemo(() => {
    if (!income) return []
    return [
      { id: 'job', name: 'Job', amount: Number(income.jobIncome || 0) },
      { id: 'business', name: 'Business', amount: Number(income.businessIncome || 0) },
      { id: 'other', name: 'Other', amount: Number(income.otherIncome || 0) },
    ]
  }, [income])

  const expenseList = useMemo(() => expenses?.expenses || [], [expenses])

  const totalIncome = incomeList.reduce((s, i) => s + i.amount, 0)
  const totalExpense = expenseList.reduce((s, i) => s + i.amount, 0)
  const savings = totalIncome - totalExpense
  const remaining = budget - totalExpense

  const Card = ({ label, amount, color }) => (
    <div className="rounded-[1.75rem] border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
      <p className="text-sm uppercase text-zinc-400">{label}</p>
      <p className={`mt-4 text-3xl font-bold ${color}`}>₹{amount.toLocaleString('en-IN')}</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-28 pb-16 px-4 md:px-10">
      <div className="max-w-6xl mx-auto">
        <div className="mb-10 rounded-[2rem] border border-white/10 bg-zinc-900/60 p-6">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-extrabold">Dashboard</h1>
              <p className="mt-2 text-sm text-zinc-400">Track your income and expenses</p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="space-y-2 text-xs uppercase text-zinc-400">
                Month
                <select
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                  className="w-full rounded-2xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none focus:border-green-500"
                >
                  {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
                </select>
              </label>

              <label className="space-y-2 text-xs uppercase text-zinc-400">
                Year
                <select
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="w-full rounded-2xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none focus:border-green-500"
                >
                  {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </label>

              <label className="space-y-2 text-xs uppercase text-zinc-400">
                Budget
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full rounded-2xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none focus:border-green-500"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-4 mb-8">
          <Card label="Income" amount={totalIncome} color="text-emerald-400" />
          <Card label="Expense" amount={totalExpense} color="text-rose-400" />
          <Card label="Savings" amount={savings} color="text-sky-400" />
          <Card label="Remaining" amount={remaining} color="text-yellow-300" />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-[2rem] border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
            <h2 className="text-xl font-semibold mb-6">Income</h2>
            <div className="space-y-3">
              {incomeList.length > 0 ? (
                incomeList.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-3xl border border-white/5 bg-black/20 p-4">
                    <p className="font-semibold">{item.name}</p>
                    <p className="font-bold text-emerald-400">+₹{item.amount.toLocaleString('en-IN')}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-zinc-500">No income data</p>
              )}
            </div>
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
            <h2 className="text-xl font-semibold mb-6">Expenses</h2>
            <div className="space-y-3">
              {expenseList.length > 0 ? (
                expenseList.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-3xl border border-white/5 bg-black/20 p-4">
                    <p className="font-semibold">{item.category}</p>
                    <p className="font-bold text-rose-400">-₹{item.amount.toLocaleString('en-IN')}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-zinc-500">No expenses</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default Home
