import React, { useEffect, useMemo, useRef, useState } from 'react'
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

const formatDate = (date) => {
  const d = new Date(date)
  return d.toISOString().slice(0, 10)
}

function Expense() {
  const today = new Date()
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth())
  const [selectedYear, setSelectedYear] = useState(today.getFullYear())
  const [monthlyBudget, setMonthlyBudget] = useState(5000)
  const [expenseItems, setExpenseItems] = useState([])
  const [hasSavedData, setHasSavedData] = useState(false)
  const [showItemForm, setShowItemForm] = useState(false)
  const [selectedItemId, setSelectedItemId] = useState(null)
  const [itemDescription, setItemDescription] = useState('')
  const [itemAmount, setItemAmount] = useState('')
  const [itemDate, setItemDate] = useState(formatDate(today))
  const [statusMessage, setStatusMessage] = useState('')

  const monthLabel = months[selectedMonth]
  const requestIdRef = useRef(0)

  const loadStoredEntry = async () => {
    const requestId = ++requestIdRef.current
    const isLatestRequest = () => requestId === requestIdRef.current

    const authRaw = typeof window !== 'undefined' ? window.localStorage.getItem('auth') : null
    const authToken = authRaw ? (() => {
      try {
        return JSON.parse(authRaw)?.token
      } catch (e) {
        return null
      }
    })() : null

    if (!authToken) {
      if (!isLatestRequest()) return
      setHasSavedData(false)
      setMonthlyBudget(5000)
      setExpenseItems([])
      setStatusMessage('Please login to load expense data from the server.')
      return
    }

    try {
      const { data } = await axiosInstance.get('/api/expense', {
        params: { month: selectedMonth, year: selectedYear },
      })

      if (!isLatestRequest()) return

      const entry = data?.entry
      if (entry) {
        setHasSavedData(true)
        setMonthlyBudget(entry.budget ?? 5000)
        setExpenseItems(entry.expenses ?? [])
        setStatusMessage('Loaded saved expense data from the server.')
        return
      }

      setHasSavedData(false)
      setMonthlyBudget(5000)
      setExpenseItems([])
      setStatusMessage('No expense data saved for this month yet.')
    } catch (error) {
      if (!isLatestRequest()) return

      if (error.response?.status === 401) {
        setStatusMessage('Server authentication failed. Please log in again.')
      } else {
        setStatusMessage(error?.response?.data?.message || 'Unable to load expense data from the server.')
      }

      setHasSavedData(false)
      setMonthlyBudget(5000)
      setExpenseItems([])
    }
  }

  useEffect(() => {
    loadStoredEntry()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth, selectedYear])

  const clearItemInputs = () => {
    setSelectedItemId(null)
    setItemDescription('')
    setItemAmount('')
    setItemDate(formatDate(today))
  }

  const handleEditItem = (item) => {
    setSelectedItemId(item.id)
    setItemDescription(item.category)
    setItemAmount(String(item.amount))
    setItemDate(item.date)
    setShowItemForm(true)
    setStatusMessage('Edit the item and click Save item to update it.')
  }

  const addCurrentItem = () => {
    if (!itemDescription || !itemAmount || !itemDate) {
      setStatusMessage('Please fill all item fields before adding or saving the item.')
      return
    }

    const updatedItem = {
      id: selectedItemId || Date.now(),
      category: itemDescription,
      amount: Number(itemAmount),
      date: itemDate,
    }

    setExpenseItems((prev) => {
      if (selectedItemId) {
        return prev.map((item) => (item.id === selectedItemId ? updatedItem : item))
      }
      return [...prev, updatedItem]
    })

    clearItemInputs()
    setStatusMessage(
      selectedItemId
        ? 'Expense item updated. You can add another item or update the month.'
        : 'Expense item added. You can add another item or update the month.',
    )
  }

  const handleUpdate = async () => {
    const nextItems = itemDescription && itemAmount && itemDate
      ? selectedItemId
        ? expenseItems.map((item) =>
            item.id === selectedItemId
              ? {
                  id: selectedItemId,
                  category: itemDescription,
                  amount: Number(itemAmount),
                  date: itemDate,
                }
              : item,
          )
        : [...expenseItems, {
            id: Date.now(),
            category: itemDescription,
            amount: Number(itemAmount),
            date: itemDate,
          }]
      : expenseItems

    const payload = {
      month: selectedMonth,
      year: selectedYear,
      budget: Number(monthlyBudget),
      expenses: nextItems,
    }

    try {
      const { data } = await axiosInstance.post('/api/expense', payload)
      setExpenseItems(nextItems)
      setHasSavedData(true)
      setStatusMessage(data?.message || 'Expense data updated successfully.')
      setShowItemForm(false)
      clearItemInputs()
    } catch (error) {
      setExpenseItems(nextItems)
      setHasSavedData(false)
      setStatusMessage(error?.response?.data?.message || 'Unable to save expense data to the server.')
      setShowItemForm(false)
      clearItemInputs()
    }
  }

  const totalExpense = useMemo(
    () => expenseItems.reduce((sum, item) => sum + Number(item.amount || 0), 0),
    [expenseItems],
  )

  const remainingBudget = Number(monthlyBudget) - totalExpense

  return (
    <div className="min-h-screen bg-[#050505] text-white pt-28 pb-16 px-4 md:px-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <section className="rounded-[2rem] border border-white/10 bg-zinc-900/60 p-6 shadow-[0_25px_80px_rgba(0,0,0,0.45)]">
          <h1 className="text-3xl font-extrabold tracking-tight">Expense planner</h1>
          <p className="mt-2 text-sm text-zinc-400 max-w-2xl">
            Select a month and year, set your budget, then add expense items. Existing month data loads automatically.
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
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">Expense summary</h2>
              <p className="mt-1 text-sm text-zinc-500">
                {monthLabel} {selectedYear}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowItemForm(true)}
              className="rounded-2xl border border-white/10 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
            >
              Add item
            </button>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[1.5rem] border border-white/10 bg-zinc-950/80 p-4">
              <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Budget</p>
              <p className="mt-3 text-3xl font-bold text-sky-400">₹{Number(monthlyBudget).toLocaleString('en-IN')}</p>
            </div>
            <div className="rounded-[1.5rem] border border-white/10 bg-zinc-950/80 p-4">
              <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Spent</p>
              <p className="mt-3 text-3xl font-bold text-rose-400">₹{totalExpense.toLocaleString('en-IN')}</p>
            </div>
            <div className="rounded-[1.5rem] border border-white/10 bg-zinc-950/80 p-4">
              <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Remaining</p>
              <p className="mt-3 text-3xl font-bold text-yellow-300">₹{Math.max(remainingBudget, 0).toLocaleString('en-IN')}</p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {expenseItems.length > 0 ? (
              expenseItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 rounded-3xl border border-white/5 bg-black/20 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold">{item.category}</p>
                    <p className="text-xs text-zinc-500">{new Date(item.date).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-3 justify-between w-full sm:w-auto">
                    <p className="text-sm font-bold text-rose-400">-₹{Number(item.amount).toLocaleString('en-IN')}</p>
                    <button
                      type="button"
                      onClick={() => handleEditItem(item)}
                      className="rounded-2xl border border-white/10 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-white/15"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-zinc-500">No expense items recorded for this month.</p>
            )}
          </div>
        </section>

        {showItemForm && (
          <section className="rounded-[2rem] border border-white/10 bg-zinc-900/60 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold">Add expense item</h2>
                <p className="mt-1 text-sm text-zinc-500">Enter the place, amount and date for this expense.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowItemForm(false)
                  clearItemInputs()
                }}
                className="rounded-2xl border border-white/10 bg-white/10 px-4 py-2 text-sm text-zinc-300 transition hover:bg-white/10"
              >
                Close
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <label className="space-y-2 text-sm text-zinc-300">
                Where spent
                <input
                  type="text"
                  value={itemDescription}
                  onChange={(e) => setItemDescription(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none focus:border-green-500"
                  placeholder="E.g. Groceries, Rent"
                />
              </label>
              <label className="space-y-2 text-sm text-zinc-300">
                Amount
                <input
                  type="number"
                  value={itemAmount}
                  onChange={(e) => setItemAmount(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none focus:border-green-500"
                  placeholder="₹0"
                />
              </label>
              <label className="space-y-2 text-sm text-zinc-300">
                Date
                <input
                  type="date"
                  value={itemDate}
                  onChange={(e) => setItemDate(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none focus:border-green-500"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={addCurrentItem}
                className="rounded-2xl bg-emerald-500 px-6 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-black transition hover:bg-emerald-400"
              >
                {selectedItemId ? 'Save item' : 'Add more items'}
              </button>
              <button
                type="button"
                onClick={handleUpdate}
                className="rounded-2xl border border-white/10 bg-white/10 px-6 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-white/15"
              >
                Update
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

export default Expense
