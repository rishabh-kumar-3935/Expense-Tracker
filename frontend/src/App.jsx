import { Routes, Route, Navigate } from 'react-router-dom'
import Header from './components/Header/header.jsx'
import Footer from './components/Footer/footer.jsx'
import './App.css'
import Home from './pages/home.jsx'
import Income from './pages/income.jsx'
import Expense from './pages/expense.jsx'
import Login from './pages/login.jsx'
import Signup from './pages/signup.jsx'
import Chart from './pages/income_chart.jsx'
import Landing from './pages/landing.jsx'
import { useSelector } from 'react-redux'

function App() {
  const isLoggedIn = useSelector((state) => state.auth.status)

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-20">
        <Routes>
          <Route path="/" element={isLoggedIn ? <Home /> : <Landing />} />
          <Route path="/income" element={isLoggedIn ? <Income /> : <Navigate to="/" replace />} />
          <Route path="/expense" element={isLoggedIn ? <Expense /> : <Navigate to="/" replace />} />
          <Route path="/chart" element={isLoggedIn ? <Chart /> : <Navigate to="/" replace />} />
          <Route path="/login" element={isLoggedIn ? <Navigate to="/" replace /> : <Login />} />
          <Route path="/signup" element={isLoggedIn ? <Navigate to="/" replace /> : <Signup />} />
          <Route path="*" element={isLoggedIn ? <Home /> : <Landing />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
