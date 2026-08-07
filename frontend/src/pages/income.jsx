import React, { useEffect, useState } from 'react'
import axiosInstance from '../api/axios'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const YEARS = [2024, 2025, 2026]

function Income() {
  const today = new Date()
  const [month, setMonth] = useState(today.getMonth())
  const [year, setYear] = useState(today.getFullYear())
  const [budget, setBudget] = useState(5000)
  const [job, setJob] = useState('')
  const [business, setBusiness] = useState('')
  const [other, setOther] = useState('')
  const [saved, setSaved] = useState(false)
  const [editing, setEditing] = useState(true)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await axiosInstance.get('/api/income', { params: { month, year } })
        const e = data?.entry
        if (e) {
          setSaved(true)
          setBudget(e.budget ?? 5000)
          setJob(e.jobIncome ?? '')
          setBusiness(e.businessIncome ?? '')
          setOther(e.otherIncome ?? '')
          setEditing(false)
          setMsg('Loaded')
        } else {
          setSaved(false)
          setBudget(5000)
          setJob('')
          setBusiness('')
          setOther('')
          setEditing(true)
          setMsg('No data')
        }
      } catch (err) {
        setMsg('Error: ' + (err?.response?.data?.message || 'Failed to load'))
      }
    }
    load()
  }, [month, year])

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      await axiosInstance.post('/api/income', {
        month,
        year,
        budget: Number(budget),
        jobIncome: Number(job),
        businessIncome: Number(business),
        otherIncome: Number(other),
      })
      setSaved(true)
      setEditing(false)
      setMsg('Saved!')
    } catch (err) {
      setMsg('Error: ' + (err?.response?.data?.message || 'Save failed'))
    }
  }

  const total = Number(job || 0) + Number(business || 0) + Number(other || 0)

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-28 pb-16 px-4 md:px-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <section className="rounded-[2rem] border border-white/10 bg-zinc-900/60 p-6">
          <h1 className="text-3xl font-extrabold">Income Planner</h1>
          <p className="mt-2 text-sm text-zinc-400">Record your income sources by month</p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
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

          <div className="mt-4 rounded-[1.75rem] border border-white/10 bg-black/20 p-4 text-sm text-zinc-300">
            {msg}
          </div>
        </section>

        <section className="rounded-[2rem] border border-white/10 bg-zinc-900/60 p-6">
          <div className="flex justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-2xl font-semibold">Income Sources</h2>
              <p className="mt-1 text-sm text-zinc-500">Enter your income details</p>
            </div>
            {saved && !editing && (
              <button
                onClick={() => setEditing(true)}
                className="rounded-2xl border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15"
              >
                Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSave} className="mt-6 grid gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm text-zinc-300">
                Job Income
                <input
                  type="number"
                  value={job}
                  onChange={(e) => setJob(e.target.value)}
                  disabled={!editing && saved}
                  className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none focus:border-green-500 disabled:opacity-50"
                />
              </label>
              <label className="space-y-2 text-sm text-zinc-300">
                Business Income
                <input
                  type="number"
                  value={business}
                  onChange={(e) => setBusiness(e.target.value)}
                  disabled={!editing && saved}
                  className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none focus:border-green-500 disabled:opacity-50"
                />
              </label>
            </div>

            <label className="space-y-2 text-sm text-zinc-300">
              Other Income
              <input
                type="number"
                value={other}
                onChange={(e) => setOther(e.target.value)}
                disabled={!editing && saved}
                className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none focus:border-green-500 disabled:opacity-50"
              />
            </label>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-[1.5rem] border border-white/10 bg-zinc-950/80 p-4">
                <p className="text-xs uppercase text-zinc-500">Total</p>
                <p className="mt-3 text-3xl font-bold text-emerald-400">₹{total.toLocaleString('en-IN')}</p>
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-zinc-950/80 p-4">
                <p className="text-xs uppercase text-zinc-500">Budget</p>
                <p className="mt-3 text-3xl font-bold text-sky-400">₹{Number(budget).toLocaleString('en-IN')}</p>
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-zinc-950/80 p-4">
                <p className="text-xs uppercase text-zinc-500">Left</p>
                <p className="mt-3 text-3xl font-bold text-yellow-300">₹{Math.max(Number(budget) - total, 0).toLocaleString('en-IN')}</p>
              </div>
            </div>

            <button
              type="submit"
              className="mt-4 w-full rounded-2xl bg-emerald-500 px-6 py-3 text-sm font-semibold uppercase text-black hover:bg-emerald-400"
            >
              Save
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}

export default Income
