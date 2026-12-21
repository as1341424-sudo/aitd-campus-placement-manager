import React, { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import { registerGlobalIconSound } from './utils/sound'
import { Globe, Mail, Phone } from 'lucide-react'

// Pages
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import StudentDashboard from './pages/StudentDashboard'
import StudentProfile from './pages/StudentProfile'
import StudentResumeAI from './pages/StudentResumeAI'
import StudentApplications from './pages/StudentApplications'
import DrivesList from './pages/DrivesList'
import DriveDetail from './pages/DriveDetail'
import AdminDashboard from './pages/AdminDashboard'
import AdminStudents from './pages/AdminStudents'
import AdminDrives from './pages/AdminDrives'
import CompanyDashboard from './pages/CompanyDashboard'
import FacultyDashboard from './pages/FacultyDashboard'
import Notifications from './pages/Notifications'

// Role Guard
function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated } = useAuthStore()
  if (!isAuthenticated()) return <Navigate to="/login" replace />
  if (allowedRoles && !allowedRoles.includes(user?.role)) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const { isAuthenticated } = useAuthStore()

  useEffect(() => {
    const unregisterSound = registerGlobalIconSound()
    return unregisterSound
  }, [])

  return (
    <div className="min-h-screen bg-surface text-slate-900 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      <Navbar />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {isAuthenticated() && <Sidebar />}

        <main className={`flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto ${!isAuthenticated() ? 'max-w-6xl mx-auto w-full' : ''}`}>
          <Routes>
            {/* Public */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/recruiter/login" element={<Login initialRole="COMPANY" />} />
            <Route path="/recruiter-login" element={<Login initialRole="COMPANY" />} />
            <Route path="/company/login" element={<Login initialRole="COMPANY" />} />
            <Route path="/register" element={<Register key="signup" />} />
            <Route path="/forgot-password" element={<Register key="recovery" recovery />} />
            <Route path="/drives" element={<DrivesList />} />
            <Route path="/drives/:id" element={<DriveDetail />} />

            {/* Student */}
            <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentDashboard /></ProtectedRoute>} />
            <Route path="/student/profile" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentProfile /></ProtectedRoute>} />
            <Route path="/student/resume-ai" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentResumeAI /></ProtectedRoute>} />
            <Route path="/student/applications" element={<ProtectedRoute allowedRoles={['STUDENT']}><StudentApplications /></ProtectedRoute>} />

            {/* Admin */}
            <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/analytics" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['ADMIN', 'FACULTY']}><AdminStudents /></ProtectedRoute>} />
            <Route path="/admin/drives" element={<ProtectedRoute allowedRoles={['ADMIN', 'COMPANY']}><AdminDrives /></ProtectedRoute>} />
            <Route path="/admin/companies" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDrives /></ProtectedRoute>} />

            {/* Company */}
            <Route path="/company/dashboard" element={<ProtectedRoute allowedRoles={['COMPANY']}><CompanyDashboard /></ProtectedRoute>} />
            <Route path="/company/profile" element={<ProtectedRoute allowedRoles={['COMPANY']}><CompanyDashboard /></ProtectedRoute>} />
            <Route path="/company/post-drive" element={<ProtectedRoute allowedRoles={['COMPANY']}><AdminDrives /></ProtectedRoute>} />
            <Route path="/company/applicants" element={<ProtectedRoute allowedRoles={['COMPANY']}><CompanyDashboard /></ProtectedRoute>} />

            {/* Faculty */}
            <Route path="/faculty/dashboard" element={<ProtectedRoute allowedRoles={['FACULTY', 'ADMIN']}><FacultyDashboard /></ProtectedRoute>} />

            {/* Shared */}
            <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-4">
            {/* Brand */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-white p-0.5 border border-indigo-400/30 flex-shrink-0">
                  <img src="/aitd-logo.png" alt="AITD" className="w-full h-full object-contain rounded-full" />
                </div>
                <span className="text-sm font-extrabold text-white">AITD Placement Portal</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Official campus placement management system of Dr. Ambedkar Institute of Technology for Divyangjan, Kanpur.
              </p>
            </div>

            {/* Quick Links */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Quick Links</p>
              <div className="grid grid-cols-2 gap-1">
                {[
                  { label: 'Login', to: '/login' },
                  { label: 'Register', to: '/register' },
                  { label: 'Placement Drives', to: '/drives' },
                  { label: 'Privacy policy', to: '/privacy-policy.html' },
                ].map((l) => (
                  <a key={l.label} href={l.to} className="text-[11px] text-slate-500 hover:text-indigo-400 transition-colors">{l.label}</a>
                ))}
                <a href="https://aitd.ac.in" target="_blank" rel="noopener noreferrer" className="text-[11px] text-slate-500 hover:text-emerald-400 transition-colors flex items-center gap-1">
                  <Globe className="w-2.5 h-2.5" /> aitd.ac.in ↗
                </a>
              </div>
            </div>

            {/* Contact */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Contact</p>
              <div className="space-y-1.5">
                <div className="flex items-start gap-1.5 text-[11px] text-slate-500">
                  <Globe className="w-3 h-3 text-indigo-400 mt-0.5 flex-shrink-0" />
                  <a href="https://aitd.ac.in" target="_blank" rel="noopener noreferrer" className="hover:text-indigo-400 transition-colors">www.aitd.ac.in</a>
                </div>
                <div className="flex items-start gap-1.5 text-[11px] text-slate-500">
                  <Mail className="w-3 h-3 text-indigo-400 mt-0.5 flex-shrink-0" />
                  <a href="mailto:placement@aitd.ac.in" className="hover:text-indigo-400 transition-colors">placement@aitd.ac.in</a>
                </div>
                <p className="text-[11px] text-slate-500">G.T. Road, Kanpur – 209 201, U.P. India</p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-900 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-center text-xs text-slate-600">
              © 2026 Dr. Ambedkar Institute of Technology for Divyangjan (AITD), Kanpur. All rights reserved.
            </p>
            <p className="text-[11px] text-slate-600">
              Training &amp; Placement Cell · AKTU Affiliated ·{' '}
              <a href="https://aitd.ac.in" target="_blank" rel="noopener noreferrer" className="text-indigo-500 hover:text-indigo-400">
                aitd.ac.in
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
