function Footer() {
  return (
    <footer className="bg-zinc-950 text-white/80 border-t border-white/10 py-6 px-4 md:px-8">
      <div className="max-w-6xl mx-auto flex flex-col gap-3 text-center md:flex-row md:items-center md:justify-between">
        <p className="text-sm">
          © {new Date().getFullYear()} Expense Tracker. Built for simple personal finance management.
        </p>
        <div className="text-sm flex flex-col gap-1 md:flex-row md:items-center md:gap-6">
          <span>Made with React, Vite, and MySQL</span>
          <span>Contact: help@expensetracker.com</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
