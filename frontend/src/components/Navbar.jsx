import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { Bell, LogOut, Sparkles, Globe, Menu, X, Building2 } from 'lucide-react'

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuthStore()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
    setMobileOpen(false)
  }

  const getDashboardLink = () => {
    if (!user) return '/login'
    switch (user.role) {
      case 'ADMIN': return '/admin/dashboard'
      case 'STUDENT': return '/student/dashboard'
      case 'COMPANY': return '/company/dashboard'
      case 'FACULTY': return '/faculty/dashboard'
      default: return '/'
    }
  }

  return (
    <nav className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 shadow-lg shadow-black/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo & Institute Name */}
          <Link to="/" className="flex items-center gap-3 group flex-shrink-0" onClick={() => setMobileOpen(false)}>
            <div className="w-10 h-10 rounded-full bg-white p-0.5 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform overflow-hidden flex-shrink-0 border-2 border-indigo-400/40">
              <img src="/aitd-logo.png" alt="AITD Kanpur" className="w-full h-full object-contain rounded-full" />
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-300 bg-clip-text text-transparent">
                  AITD PLACEMENTS
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  Kanpur
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium leading-none mt-0.5">
                Dr. Ambedkar Institute of Technology for Divyangjan
              </p>
            </div>
            {/* Mobile short name */}
            <span className="sm:hidden font-extrabold text-sm text-white">AITD</span>
          </Link>

          {/* Desktop Right Navigation */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Official Website link — always visible */}
            <a
              href="https://aitd.ac.in"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-emerald-400 hover:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/10 transition-all"
              title="AITD Official Website"
            >
              <Globe className="w-3.5 h-3.5" />
              aitd.ac.in
            </a>

            {isAuthenticated() ? (
              <>
                <Link
                  to={getDashboardLink()}
                  className="px-3.5 py-1.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Dashboard
                </Link>

                {user?.role === 'STUDENT' && (
                  <Link
                    to="/student/resume-ai"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-violet-600/20 to-indigo-600/20 text-indigo-300 border border-indigo-500/30 hover:border-indigo-500/60 transition-all"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                    AI Resume Hub
                  </Link>
                )}

                <Link
                  to="/notifications"
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors relative"
                  title="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-500" />
                </Link>

                <div className="flex items-center gap-3 pl-2 border-l border-slate-800">
                  <div className="text-right">
                    <p className="text-xs font-semibold text-slate-200 truncate max-w-[120px]">{user?.full_name || user?.email}</p>
                    <p className="text-[10px] uppercase font-mono tracking-wider text-indigo-400 font-bold">{user?.role}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    title="Sign Out"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/recruiter/login"
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl text-violet-300 bg-violet-500/10 border border-violet-500/30 hover:bg-violet-500/20 hover:border-violet-500/60 transition-all group"
                >
                  <Building2 className="w-3.5 h-3.5 text-violet-400 shady-violet shady-icon" />
                  <span>Recruiter Portal</span>
                </Link>
                <Link to="/login" className="px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors">
                  Sign In
                </Link>
                <Link to="/register" className="px-3.5 py-1.5 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 transition-all active:scale-95">
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="sm:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="w-5 h-5 shady-icon" /> : <Menu className="w-5 h-5 shady-icon" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="sm:hidden border-t border-slate-800 bg-slate-900/98 px-4 py-4 space-y-2">
          <Link
            to="/recruiter/login"
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-bold text-violet-300 border border-violet-500/30 bg-violet-500/10"
            onClick={() => setMobileOpen(false)}
          >
            <Building2 className="w-4 h-4 text-violet-400 shady-violet shady-icon" /> Recruiter ATS Portal
          </Link>
          <a
            href="https://aitd.ac.in"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-emerald-400 border border-emerald-500/30 bg-emerald-500/5"
            onClick={() => setMobileOpen(false)}
          >
            <Globe className="w-4 h-4 shady-icon" /> Visit aitd.ac.in (Official Site)
          </a>
          {isAuthenticated() ? (
            <>
              <Link to={getDashboardLink()} onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800">Dashboard</Link>
              {user?.role === 'STUDENT' && (
                <Link to="/student/resume-ai" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-indigo-300 hover:bg-slate-800">
                  <Sparkles className="w-4 h-4" /> AI Resume Hub
                </Link>
              )}
              <Link to="/notifications" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800">
                <Bell className="w-4 h-4" /> Notifications
              </Link>
              <div className="border-t border-slate-800 pt-2 mt-2">
                <div className="px-3 py-1 mb-1">
                  <p className="text-xs font-semibold text-slate-200">{user?.full_name || user?.email}</p>
                  <p className="text-[10px] uppercase font-mono text-indigo-400 font-bold">{user?.role}</p>
                </div>
                <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10">
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-medium text-slate-200 hover:bg-slate-800">Sign In</Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="block px-3 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white text-center">Register</Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
