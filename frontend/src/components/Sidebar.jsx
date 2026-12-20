import React, { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import {
  LayoutDashboard,
  UserCheck,
  Briefcase,
  FileText,
  Building2,
  Users,
  BarChart3,
  Sparkles,
  CheckCircle2,
  FolderGit2,
  Bell,
  Settings,
  Menu
} from 'lucide-react'

export default function Sidebar() {
  const { user } = useAuthStore()
  const [isOpen, setIsOpen] = useState(true)

  const getLinks = () => {
    switch (user?.role) {
      case 'STUDENT':
        return [
          { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { to: '/student/profile', label: 'My Profile', icon: UserCheck },
          { to: '/drives', label: 'Placement Drives', icon: Briefcase },
          { to: '/student/applications', label: 'My Applications', icon: FileText },
          { to: '/student/resume-ai', label: 'AI Resume Hub', icon: Sparkles, badge: 'AI' },
          { to: '/notifications', label: 'Notifications', icon: Bell },
        ]
      case 'ADMIN':
        return [
          { to: '/admin/dashboard', label: 'TPO Overview', icon: LayoutDashboard },
          { to: '/admin/students', label: 'Student Directory', icon: Users },
          { to: '/admin/companies', label: 'Company Partners', icon: Building2 },
          { to: '/admin/drives', label: 'Placement Drives', icon: Briefcase },
          { to: '/admin/analytics', label: 'Placement Analytics', icon: BarChart3 },
          { to: '/notifications', label: 'Broadcasts', icon: Bell },
        ]
      case 'COMPANY':
        return [
          { to: '/company/dashboard', label: 'Recruiter Hub', icon: LayoutDashboard },
          { to: '/company/profile', label: 'Company Profile', icon: Building2 },
          { to: '/company/post-drive', label: 'Post New Drive', icon: Briefcase },
          { to: '/company/applicants', label: 'Candidate Pipeline', icon: Users },
        ]
      case 'FACULTY':
        return [
          { to: '/faculty/dashboard', label: 'Department Stats', icon: LayoutDashboard },
          { to: '/admin/students', label: 'Student Progress', icon: Users },
          { to: '/drives', label: 'Active Drives', icon: Briefcase },
        ]
      default:
        return []
    }
  }

  const links = getLinks()

  return (
    <aside className={isOpen ? 'w-64 p-4 min-h-[calc(100vh-4rem)] bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0' : 'w-0 p-0 shrink-0'}>
      <div className="space-y-1">
        <button type="button" onClick={() => setIsOpen((open) => !open)} aria-expanded={isOpen} aria-controls="sidebar-navigation" aria-label={isOpen ? 'Hide sidebar' : 'Show sidebar'} className="fixed left-3 top-20 z-40 flex h-10 w-10 items-center justify-center rounded-lg bg-white/95 text-slate-700 shadow-sm border border-slate-200 hover:bg-slate-100"><Menu className="w-5 h-5" /></button>
        <div id="sidebar-navigation" className={isOpen ? 'space-y-1 pt-12' : 'hidden'}>
        <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Navigation ({user?.role})
        </div>
        {links.map((link) => {
          const Icon = link.icon
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/30 shadow-sm shadow-indigo-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </div>
              {link.badge && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-gradient-to-r from-violet-600 to-indigo-600 text-white">
                  {link.badge}
                </span>
              )}
            </NavLink>
          )
        })}
        </div>
      </div>

      <div className={isOpen ? 'p-3 bg-slate-800/40 rounded-xl border border-slate-800 flex items-center gap-3' : 'hidden'}>
        <div className="w-10 h-10 rounded-full bg-white p-0.5 border border-indigo-400/30 flex-shrink-0">
          <img src="/aitd-logo.png" alt="AITD Logo" className="w-full h-full object-contain rounded-full" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></div>
            <p className="text-xs font-semibold text-slate-200">AITD Placement Cell</p>
          </div>
          <p className="text-[10px] text-slate-500 font-mono">
            AKTU Code: 164 • Kanpur
          </p>
        </div>
      </div>
    </aside>
  )
}
