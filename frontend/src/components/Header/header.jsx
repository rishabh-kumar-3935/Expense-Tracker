import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../../store/authSlice'

function Header() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const isLoggedIn = useSelector((state) => state.auth.status)

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  return (
    <header className="h-20 bg-zinc-950/95 border-b border-white/10 fixed top-0 left-0 w-full z-50 px-4 md:px-8 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="text-lg md:text-xl font-bold text-white">LOGO</div>
        <nav className="flex items-center gap-2">
          <Link
            to="/"
            className="px-4 py-2 rounded-2xl text-sm text-white/90 hover:bg-white/10 transition"
          >
            Home
          </Link>
          <Link
            to="/income"
            className="px-4 py-2 rounded-2xl text-sm text-white/90 hover:bg-white/10 transition"
          >
            Income
          </Link>
          <Link
            to="/expense"
            className="px-4 py-2 rounded-2xl text-sm text-white/90 hover:bg-white/10 transition"
          >
            Expense
          </Link>
          <Link
            to="/chart"
            className="px-4 py-2 rounded-2xl text-sm text-white/90 hover:bg-white/10 transition"
          >
            Chart
          </Link>
          {isLoggedIn ? (
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 rounded-2xl text-sm text-white/90 hover:bg-white/10 transition"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 rounded-2xl text-sm text-white/90 hover:bg-white/10 transition"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Header
