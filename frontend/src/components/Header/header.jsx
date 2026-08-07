import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../../store/authSlice'
import notebookIcon from '../../assets/open-notebook-pen-2.svg'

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
        <div className="w-12"><img src={notebookIcon} alt="Open notebook logo" className="w-full h-full object-contain drop-shadow-[0_0_10px_rgba(59,130,246,0.3)]" /> </div>
        <span className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent font-extrabold">
            EXPENSE TRACKER
         </span>
       
      </div>
       <nav className="flex items-center  ml-auto gap-6">
          {isLoggedIn ? (
            <>
              <Link
                to="/"
                className="px-4 py-2 rounded-2xl bg-zinc-500 text-sm text-white/90 hover:bg-white/10 transition"
              >
                Home
              </Link>
              <Link
                to="/income"
                className="px-4 py-2 rounded-2xl bg-zinc-500 text-sm text-white/90 hover:bg-white/10 transition"
              >
                Income
              </Link>
              <Link
                to="/expense"
                className="px-4 py-2 rounded-2xl bg-zinc-500 text-sm text-white/90 hover:bg-white/10 transition"
              >
                Expense
              </Link>
              <Link
                to="/chart"
                className="px-4 py-2 rounded-2xl bg-zinc-500 text-sm text-white/90 hover:bg-white/10 transition"
              >
                Chart
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-2 rounded-2xl bg-red-400 text-sm text-white/90 hover:bg-red-500 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/signup"
                className="m-2 px-4 py-2 rounded-2xl bg-zinc-500 text-sm text-white/90 hover:bg-white/10 transition"
              >
                Signup
              </Link>
              <Link
                to="/login"
                className="m-4 px-4 py-2 rounded-2xl text-sm text-white/90 bg-zinc-500 hover:bg-white/10 transition"
              >
                Login
              </Link>
            </>
          )}
        </nav>
    </header>
  )
}

export default Header
