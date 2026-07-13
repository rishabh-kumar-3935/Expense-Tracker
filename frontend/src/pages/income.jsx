import React, { useEffect, useState } from 'react'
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

const years = [2024, 2025, 2026]

function Income() {
  const today = new Date()
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth())
  const [selectedYear, setSelectedYear] = useState(today.getFullYear())
  const [monthlyBudget, setMonthlyBudget] = useState(5000)
  const [jobIncome, setJobIncome] = useState('')
  const [businessIncome, setBusinessIncome] = useState('')
  const [otherIncome, setOtherIncome] = useState('')
  const [hasSavedData, setHasSavedData] = useState(false)
  const [isEditing, setIsEditing] = useState(true)
  const [statusMessage, setStatusMessage] = useState('')

  const loadStoredEntry = async () => {
    try {
      const { data } = await axiosInstance.get('/api/income', {
        params: { month: selectedMonth, year: selectedYear },
      })

      const entry = data?.entry
      if (entry) {
        setHasSavedData(true)
        setMonthlyBudget(entry.budget ?? 5000)
        setJobIncome(entry.jobIncome ?? '')
        setBusinessIncome(entry.businessIncome ?? '')
        setOtherIncome(entry.otherIncome ?? '')
        setIsEditing(false)
        setStatusMessage('Loaded saved income data for this month from the server.')
        return
      }
    } catch (error) {
      setStatusMessage(error?.response?.data?.message || 'Unable to load income data from the server.')
    }

    setHasSavedData(false)
    setMonthlyBudget(5000)
    setJobIncome('')
    setBusinessIncome('')
    setOtherIncome('')
    setIsEditing(true)
    setStatusMessage('No income data saved for this month yet.')
  }

  useEffect(() => {
    loadStoredEntry()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth, selectedYear])

  const handleSave = async (e) => {
    e.preventDefault()
    const payload = {
      month: selectedMonth,
      year: selectedYear,
      budget: Number(monthlyBudget),
      jobIncome: Number(jobIncome),
      businessIncome: Number(businessIncome),
      otherIncome: Number(otherIncome),
    }

    try {
      const { data } = await axiosInstance.post('/api/income', payload)
      setHasSavedData(true)
      setIsEditing(false)
      setStatusMessage(data?.message || 'Income data saved successfully.')
    } catch (error) {
      setHasSavedData(false)
      setIsEditing(false)
      setStatusMessage(error?.response?.data?.message || 'Unable to save income data to the server.')
    }
  }

  const totalIncome =
    Number(jobIncome || 0) + Number(businessIncome || 0) + Number(otherIncome || 0)

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-28 pb-16 px-4 md:px-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <section className="rounded-[2rem] border border-white/10 bg-zinc-900/60 p-6 shadow-[0_25px_80px_rgba(0,0,0,0.45)]">
          <h1 className="text-3xl font-extrabold tracking-tight">Income planner</h1>
          <p className="mt-2 text-sm text-zinc-400 max-w-2xl">
            Choose month and year, then enter your job, business, and other income sources. Existing values will load automatically.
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

          <div className="mt-4 rounded-[1.75rem] border border-white/10 bg-black/20 p-4 text-sm text-zinc-300">
            {statusMessage}
          </div>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-zinc-900/60 p-6 shadow-xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">Income entry</h2>
              <p className="mt-1 text-sm text-zinc-500">Enter your income details for selected month and year.</p>
            </div>
            {hasSavedData && !isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="rounded-2xl border border-white/10 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
              >
                Edit saved values
              </button>
            )}
          </div>

          <form onSubmit={handleSave} className="mt-6 grid gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm text-zinc-300">
                Job income
                <input
                  type="number"
                  value={jobIncome}
                  onChange={(e) => setJobIncome(e.target.value)}
                  disabled={!isEditing && hasSavedData}
                  className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none focus:border-green-500 disabled:opacity-60"
                />
              </label>
              <label className="space-y-2 text-sm text-zinc-300">
                Business income
                <input
                  type="number"
                  value={businessIncome}
                  onChange={(e) => setBusinessIncome(e.target.value)}
                  disabled={!isEditing && hasSavedData}
                  className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none focus:border-green-500 disabled:opacity-60"
                />
              </label>
            </div>

            <label className="space-y-2 text-sm text-zinc-300">
              Other income
              <input
                type="number"
                value={otherIncome}
                onChange={(e) => setOtherIncome(e.target.value)}
                disabled={!isEditing && hasSavedData}
                className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none focus:border-green-500 disabled:opacity-60"
              />
            </label>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-[1.5rem] border border-white/10 bg-zinc-950/80 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Total income</p>
                <p className="mt-3 text-3xl font-bold text-emerald-400">₹{totalIncome.toLocaleString('en-IN')}</p>
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-zinc-950/80 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Budget</p>
                <p className="mt-3 text-3xl font-bold text-sky-400">₹{Number(monthlyBudget).toLocaleString('en-IN')}</p>
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-zinc-950/80 p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Remaining</p>
                <p className="mt-3 text-3xl font-bold text-yellow-300">₹{Math.max(Number(monthlyBudget) - totalIncome, 0).toLocaleString('en-IN')}</p>
              </div>
            </div>

            <button
              type="submit"
              className="mt-4 w-full rounded-2xl bg-emerald-500 px-6 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-black transition hover:bg-emerald-400"
            >
              Save income details
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}

export default Income
