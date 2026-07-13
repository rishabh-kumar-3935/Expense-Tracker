import React, { useEffect, useMemo, useState } from 'react'
import axiosInstance from '../api/axios'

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

const years = [2024, 2025, 2026, 2027]

const formatDate = (year, month) => {
  const mm = String(month + 1).padStart(2, '0')
  return `${year}-${mm}-01`
}

function Chart() {
  const today = new Date()
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth())
  const [selectedYear, setSelectedYear] = useState(today.getFullYear())
  const [incomeData, setIncomeData] = useState(null)
  const [expenseData, setExpenseData] = useState(null)

  useEffect(() => {
    async function fetchChartData() {
      try {
        const { data } = await axiosInstance.get('/api/chart', {
          params: { month: selectedMonth, year: selectedYear },
        })
        setIncomeData(data.income)
        setExpenseData(data.expense)
      } catch (error) {
        setIncomeData(null)
        setExpenseData(null)
      }
    }

    fetchChartData()
  }, [selectedMonth, selectedYear])

  const monthlyIncome = useMemo(() => {
    if (!incomeData) return 0
    return (
      Number(incomeData.jobIncome || 0) +
      Number(incomeData.businessIncome || 0) +
      Number(incomeData.otherIncome || 0)
    )
  }, [incomeData])

  const totalExpense = useMemo(() => {
    if (!expenseData?.expenses) return 0
    return expenseData.expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0)
  }, [expenseData])

  const totalSaving = monthlyIncome - totalExpense
  const positiveSaving = Math.max(totalSaving, 0)

  const maxScale = Math.max(monthlyIncome, totalExpense, positiveSaving, 1)

  const getCircleMetrics = (value, radius) => {
    const circumference = 2 * Math.PI * radius
    const filled = Math.min(Math.max(value / maxScale, 0), 1) * circumference
    return { circumference, filled }
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-28 pb-16 px-4 md:px-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <section className="rounded-[2rem] border border-white/10 bg-zinc-900/60 p-6 shadow-[0_25px_80px_rgba(0,0,0,0.45)]">
          <h1 className="text-3xl font-extrabold tracking-tight">Monthly Chart</h1>
          <p className="mt-2 text-sm text-zinc-400 max-w-2xl">
            Select month and year to view income vs expense and savings for that month.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="space-y-2 text-xs uppercase tracking-[0.3em] text-zinc-400">
              Month
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="w-full rounded-2xl border border-white/10 bg-black/50 px-4 py-3 text-sm text-white outline-none focus:border-green-500"
              >
                {months.map((name, idx) => (
                  <option key={name} value={idx}>
                    {name}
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

            <div className="space-y-2 text-xs uppercase tracking-[0.3em] text-zinc-400">
              Data available
              <div className="rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white">
                {incomeData || expenseData ? 'Yes' : 'No'}
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-[1.75rem] border border-white/10 bg-black/30 p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Income</p>
              <p className="mt-3 text-3xl font-bold text-emerald-400">₹{monthlyIncome.toLocaleString('en-IN')}</p>
            </div>
            <div className="rounded-[1.75rem] border border-white/10 bg-black/30 p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Expense</p>
              <p className="mt-3 text-3xl font-bold text-rose-400">₹{totalExpense.toLocaleString('en-IN')}</p>
            </div>
            <div className="rounded-[1.75rem] border border-white/10 bg-black/30 p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Saving</p>
              <p className="mt-3 text-3xl font-bold text-yellow-300">₹{totalSaving.toLocaleString('en-IN')}</p>
            </div>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_0.7fr]">
            <div className="rounded-[2rem] border border-white/10 bg-black/20 p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">Concentric chart</h2>
                  <p className="mt-1 text-sm text-zinc-500">Income, expense, and savings for selected month.</p>
                </div>
                <div className="space-y-2 text-right">
                  <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Month</p>
                  <p className="text-sm text-white">{months[selectedMonth]} {selectedYear}</p>
                </div>
              </div>

              <div className="mt-8 flex justify-center">
                <div className="relative h-[280px] w-[280px]">
                  <svg viewBox="0 0 180 180" className="h-full w-full">
                    <circle cx="90" cy="90" r="72" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="12" />
                    <circle
                      cx="90"
                      cy="90"
                      r="72"
                      fill="none"
                      stroke="#2dd4bf"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={getCircleMetrics(monthlyIncome, 72).circumference}
                      strokeDashoffset={getCircleMetrics(monthlyIncome, 72).circumference - getCircleMetrics(monthlyIncome, 72).filled}
                      transform="rotate(-90 90 90)"
                    />

                    <circle cx="90" cy="90" r="52" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="12" />
                    <circle
                      cx="90"
                      cy="90"
                      r="52"
                      fill="none"
                      stroke="#fb7185"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={getCircleMetrics(totalExpense, 52).circumference}
                      strokeDashoffset={getCircleMetrics(totalExpense, 52).circumference - getCircleMetrics(totalExpense, 52).filled}
                      transform="rotate(-90 90 90)"
                    />

                    <circle cx="90" cy="90" r="32" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="12" />
                    <circle
                      cx="90"
                      cy="90"
                      r="32"
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={getCircleMetrics(positiveSaving, 32).circumference}
                      strokeDashoffset={getCircleMetrics(positiveSaving, 32).circumference - getCircleMetrics(positiveSaving, 32).filled}
                      transform="rotate(-90 90 90)"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <p className="text-xs uppercase tracking-[0.3em] text-zinc-400">Saving</p>
                    <p className="mt-2 text-3xl font-bold text-yellow-300">₹{totalSaving.toLocaleString('en-IN')}</p>
                    <p className="mt-1 text-sm text-zinc-500">{totalSaving >= 0 ? 'Positive' : 'Negative'}</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 grid gap-3">
                <div className="rounded-2xl border border-white/10 bg-zinc-950/60 p-4">
                  <div className="flex items-center justify-between text-sm text-zinc-400">
                    <span className="flex items-center gap-2">
                      <span className="block h-2.5 w-2.5 rounded-full bg-emerald-400" /> Income
                    </span>
                    <span>₹{monthlyIncome.toLocaleString('en-IN')}</span>
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-zinc-950/60 p-4">
                  <div className="flex items-center justify-between text-sm text-zinc-400">
                    <span className="flex items-center gap-2">
                      <span className="block h-2.5 w-2.5 rounded-full bg-rose-400" /> Expense
                    </span>
                    <span>₹{totalExpense.toLocaleString('en-IN')}</span>
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-zinc-950/60 p-4">
                  <div className="flex items-center justify-between text-sm text-zinc-400">
                    <span className="flex items-center gap-2">
                      <span className="block h-2.5 w-2.5 rounded-full bg-yellow-300" /> Saving
                    </span>
                    <span>₹{totalSaving.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-black/20 p-6">
              <h2 className="text-xl font-semibold">Details</h2>
              {incomeData || expenseData ? (
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[1.75rem] border border-white/10 bg-black/30 p-5">
                    <h3 className="text-sm uppercase tracking-[0.3em] text-zinc-500">Income details</h3>
                    <div className="mt-4 space-y-3 text-sm text-zinc-300">
                      <div className="flex justify-between">
                        <span>Job</span>
                        <span>₹{Number(incomeData?.jobIncome || 0).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Business</span>
                        <span>₹{Number(incomeData?.businessIncome || 0).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Other</span>
                        <span>₹{Number(incomeData?.otherIncome || 0).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-[1.75rem] border border-white/10 bg-black/30 p-5">
                    <h3 className="text-sm uppercase tracking-[0.3em] text-zinc-500">Expense items</h3>
                    <div className="mt-4 space-y-3 text-sm text-zinc-300">
                      {expenseData?.expenses?.length > 0 ? (
                        expenseData.expenses.map((item) => (
                          <div key={item.id} className="flex justify-between">
                            <span>{item.category}</span>
                            <span>₹{Number(item.amount || 0).toLocaleString('en-IN')}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-zinc-500">No expense items recorded.</p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-sm text-zinc-500">No income or expense data saved for this month yet.</p>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Chart
