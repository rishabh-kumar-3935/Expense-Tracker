import { Routes, Route } from 'react-router-dom'
import Header from './components/Header/header.jsx'
import './App.css'
import Home from './pages/home.jsx'
import Income from './pages/income.jsx'
import Expense from './pages/expense.jsx'
import Login from './pages/login.jsx'
import Signup from './pages/signup.jsx'
import Chart from './pages/income_chart.jsx'

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/income" element={<Income />} />
        <Route path="/expense" element={<Expense />} />
        <Route path="/chart" element={<Chart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </>
  )
}

export default App
