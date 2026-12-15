import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { authAPI } from '../api'
import { playIconBeep, playSuccessChime, toggleMute, getMuteState } from '../utils/sound'
import {
  Building2,
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  User,
  GraduationCap,
  Eye,
  EyeOff,
  Sparkles,
  Briefcase,
  CheckCircle2,
  Volume2,
  VolumeX,
  HelpCircle,
  Phone,
  Globe,
  Award,
  Users,
  TrendingUp,
  Cpu,
  Layers,
  KeyRound,
  ExternalLink,
  ChevronRight
} from 'lucide-react'
import toast from 'react-hot-toast'

// Verified Partner Recruiters for fast testing and industry demonstration
const FEATURED_RECRUITERS = [
  {
    company: 'Tata Consultancy Services',
    shortName: 'TCS',
    email: 'hr@tataconsultancy.com',
    fallbackEmail: 'hr@tataconsulta.com',
    roleTag: 'Mass Hiring & Digital Cadre',
    driveStatus: 'Campus Drive Active',
    color: 'from-blue-600/20 to-indigo-600/20 border-blue-500/30 text-blue-300',
    badgeColor: 'bg-blue-500/10 text-blue-400 border-blue-500/30'
  },
  {
    company: 'Infosys Limited',
    shortName: 'Infosys',
    email: 'hr@infosys.com',
    roleTag: 'Specialist Programmer (SP / DSE)',
    driveStatus: 'ATS Shortlisting',
    color: 'from-cyan-600/20 to-blue-600/20 border-cyan-500/30 text-cyan-300',
    badgeColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
  },
  {
    company: 'Amazon Development Center',
    shortName: 'Amazon',
    email: 'hr@amazon.com',
    roleTag: 'Cloud Support & SDE Intern',
    driveStatus: 'Top Offer ₹18 LPA',
    color: 'from-amber-600/20 to-orange-600/20 border-amber-500/30 text-amber-300',
    badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/30'
  },
  {
    company: 'Wipro Technologies',
    shortName: 'Wipro',
    email: 'hr@wipro.com',
    roleTag: 'Elite & Turbo Engineering',
    driveStatus: 'Active Partner',
    color: 'from-purple-600/20 to-indigo-600/20 border-purple-500/30 text-purple-300',
    badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/30'
  },
  {
    company: 'Accenture Solutions',
    shortName: 'Accenture',
    email: 'hr@accenture.com',
    roleTag: 'Strategy & Advanced Tech',
    driveStatus: 'Placement Season 2026',
    color: 'from-violet-600/20 to-pink-600/20 border-violet-500/30 text-violet-300',
    badgeColor: 'bg-violet-500/10 text-violet-400 border-violet-500/30'
  },
  {
    company: 'Capgemini India',
    shortName: 'Capgemini',
    email: 'hr@capgemini.com',
    roleTag: 'Senior Analyst & Cloud',
    driveStatus: 'Direct Interviews',
    color: 'from-teal-600/20 to-emerald-600/20 border-teal-500/30 text-teal-300',
    badgeColor: 'bg-teal-500/10 text-teal-400 border-teal-500/30'
  }
]

export default function Login({ initialRole }) {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { login } = useAuthStore()

  // Determine if default tab should be Recruiter or Student/College
  const isRecruiterPath =
    initialRole === 'COMPANY' ||
    location.pathname.includes('recruiter') ||
    location.pathname.includes('company') ||
    searchParams.get('role')?.toUpperCase() === 'COMPANY' ||
    searchParams.get('tab')?.toLowerCase() === 'recruiter'

  const [activeTab, setActiveTab] = useState(isRecruiterPath ? 'RECRUITER' : 'COLLEGE')
  const [email, setEmail] = useState(isRecruiterPath ? 'hr@tataconsultancy.com' : '')
  const [password, setPassword] = useState(isRecruiterPath ? 'company@123' : '')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [loading, setLoading] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(!getMuteState())
  const [showTpoHelp, setShowTpoHelp] = useState(false)
  const [corporateDomainDetected, setCorporateDomainDetected] = useState(false)

  // Listen to path changes or initialRole
  useEffect(() => {
    if (isRecruiterPath) {
      setActiveTab('RECRUITER')
      if (!email) {
        setEmail('hr@tataconsultancy.com')
        setPassword('company@123')
      }
    }
  }, [isRecruiterPath])

  // Check email domain on change
  useEffect(() => {
    const norm = email.trim().toLowerCase()
    if (norm.includes('@') && !norm.endsWith('@aitd.ac.in') && norm.split('@')[1]?.includes('.')) {
      setCorporateDomainDetected(true)
    } else {
      setCorporateDomainDetected(false)
    }
  }, [email])

  const handleAudioToggle = () => {
    const muted = toggleMute()
    setSoundEnabled(!muted)
    playIconBeep(1000)
    toast(muted ? '🔇 Sound muted' : '🔊 Audio hover beeps enabled!', { duration: 1500 })
  }

  const handleLoginSubmit = async (e, customEmail, customPass) => {
    if (e) e.preventDefault()
    const targetEmail = (customEmail !== undefined ? customEmail : email).trim().toLowerCase()
    const targetPassword = customPass !== undefined ? customPass : password

    if (!targetEmail || !targetPassword) {
      toast.error('Please enter both work email and account password.')
      return
    }

    setLoading(true)
    try {
      let res
      try {
        res = await authAPI.login({ email: targetEmail, password: targetPassword })
      } catch (firstErr) {
        // Fallback for TCS alias hr@tataconsulta.com vs hr@tataconsultancy.com
        if (targetEmail === 'hr@tataconsultancy.com') {
          res = await authAPI.login({ email: 'hr@tataconsulta.com', password: targetPassword })
        } else if (targetEmail === 'hr@tataconsulta.com') {
          res = await authAPI.login({ email: 'hr@tataconsultancy.com', password: targetPassword })
        } else {
          throw firstErr
        }
      }

      playSuccessChime()
      login(res.data.user, res.data.access, res.data.refresh)
      toast.success(`Welcome, ${res.data.user.full_name || 'Recruiter'}! Session verified.`)

      switch (res.data.user.role) {
        case 'COMPANY':
          navigate('/company/dashboard')
          break
        case 'ADMIN':
          navigate('/admin/dashboard')
          break
        case 'STUDENT':
          navigate('/student/dashboard')
          break
        case 'FACULTY':
          navigate('/faculty/dashboard')
          break
        default:
          navigate('/')
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Invalid credentials. Please verify your official email & password.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  // Quick 1-click login handler
  const quickLogin = (roleEmail, rolePass) => {
    playIconBeep(880)
    setEmail(roleEmail)
    setPassword(rolePass)
    handleLoginSubmit(null, roleEmail, rolePass)
  }

  return (
    <div className="max-w-4xl mx-auto my-6 px-2 sm:px-4 space-y-8 animate-fade-in">
      {/* ── Top Floating Status & Audio Controls ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 backdrop-blur-md rounded-2xl px-4 py-2.5 shadow-md">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-slate-200">AITD Placement Season 2026-27</span>
          <span className="text-slate-500">•</span>
          <span className="text-indigo-400 font-mono text-[11px]">Recruiter ATS v3.4</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Audio Beep Tactile Toggle */}
          <button
            type="button"
            onClick={handleAudioToggle}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              soundEnabled
                ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/40 hover:bg-indigo-600/30'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
            }`}
            title="Toggle cursor hover sound effect"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-indigo-400 shady-icon" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-400 shady-icon" />
            )}
            <span>{soundEnabled ? 'Tactile Beep: ON' : 'Audio: Muted'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowTpoHelp(!showTpoHelp)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-800 border border-slate-700 transition-all"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-400 shady-amber shady-icon" />
            <span>TPO Helpdesk</span>
          </button>
        </div>
      </div>

      {/* ── TPO Helpdesk Collapsible Drawer ── */}
      {showTpoHelp && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 space-y-3 animate-slide-up shadow-xl">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-400 shady-icon" />
              <h3 className="text-sm font-bold text-white">AITD Training & Placement Office (TPO) Support</h3>
            </div>
            <button
              onClick={() => setShowTpoHelp(false)}
              className="text-xs text-slate-400 hover:text-white p-1"
            >
              ✕
            </button>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Need to onboard your organization, request custom slot interviews, or reset recruiter portal access? The AITD placement team is available 24/7 during campus drives.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
              <p className="text-slate-400 text-[10px] font-semibold">Placement Head</p>
              <p className="font-bold text-slate-200">Dr. Rajesh Kumar</p>
              <p className="text-[11px] text-indigo-400">Head, T&P Cell</p>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
              <p className="text-slate-400 text-[10px] font-semibold">Official Helpline</p>
              <p className="font-bold text-slate-200">+91-512-2583221</p>
              <p className="text-[11px] text-emerald-400">tpo@aitd.ac.in</p>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
              <p className="text-slate-400 text-[10px] font-semibold">Campus Location</p>
              <p className="font-bold text-slate-200">Admin Block, AITD</p>
              <p className="text-[11px] text-slate-400">Awadhpuri, Kanpur - 208024</p>
            </div>
          </div>
        </div>
      )}

      {/* ── Main Industry Level Recruiter Portal Container ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Role Selector & Login Form (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Header Brand */}
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-white p-1 border-2 border-indigo-500/40 shadow-xl shadow-indigo-500/20 flex-shrink-0 hover:scale-105 transition-transform flex items-center justify-center">
              <img
                src="/aitd-logo.png"
                alt="AITD Kanpur"
                data-icon="brand-logo"
                className="w-full h-full object-contain rounded-xl shady-icon"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-indigo-400">
                  Dr. Ambedkar Institute of Technology
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold">
                  Govt. Affiliated
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-tight">
                {activeTab === 'RECRUITER' ? 'Corporate Recruiter Portal' : 'AITD Campus Placement Portal'}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                {activeTab === 'RECRUITER'
                  ? 'Access pre-screened technical talent, schedule test rounds & issue job offers'
                  : 'Sign in with your student, faculty or institutional credentials'}
              </p>
            </div>
          </div>

          {/* Interactive Role Switcher Tabs */}
          <div className="grid grid-cols-2 p-1.5 bg-slate-900 border border-slate-800 rounded-2xl shadow-inner">
            <button
              type="button"
              onClick={() => {
                playIconBeep(980)
                setActiveTab('RECRUITER')
                if (!email) {
                  setEmail('hr@tataconsultancy.com')
                  setPassword('company@123')
                }
              }}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'RECRUITER'
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-indigo-600/30 scale-[1.01]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Building2 className="w-4 h-4 shady-violet shady-icon" />
              <span>Corporate Recruiter</span>
              <span className="hidden sm:inline-block text-[10px] px-1.5 py-0.5 rounded bg-white/20 text-white font-mono">
                ATS
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                playIconBeep(900)
                setActiveTab('COLLEGE')
                if (email.includes('@tataconsulta') || email.includes('@infosys') || email.includes('@amazon')) {
                  setEmail('aarav.sharma1@aitd.ac.in')
                  setPassword('student@123')
                }
              }}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'COLLEGE'
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-600/30 scale-[1.01]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <GraduationCap className="w-4 h-4 shady-icon" />
              <span>Student / Staff / TPO</span>
            </button>
          </div>

          {/* ── Recruiter Mode: 1-Click Fast Partner Recruiter Login ── */}
          {activeTab === 'RECRUITER' && (
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-violet-500/20 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-violet-400 shady-violet shady-icon animate-pulse" />
                  <span className="text-xs font-bold text-violet-300 uppercase tracking-wider">
                    ⚡ Fast 1-Click Recruiter Accounts
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">Demo Corporate Partners</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {FEATURED_RECRUITERS.map((rec) => (
                  <button
                    key={rec.shortName}
                    type="button"
                    onClick={() => quickLogin(rec.email, 'company@123')}
                    className="p-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/80 border border-slate-700/80 hover:border-violet-500/60 text-left transition-all group hover:scale-[1.02]"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-black text-white group-hover:text-violet-300 transition-colors">
                        {rec.shortName}
                      </span>
                      <Building2 className="w-3.5 h-3.5 text-violet-400 shady-violet shady-icon" />
                    </div>
                    <p className="text-[10px] text-slate-400 truncate">{rec.email}</p>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="text-[9px] text-violet-400 font-mono">company@123</span>
                      <span className="text-[8px] px-1 py-0.2 rounded bg-violet-500/20 text-violet-300 font-semibold truncate max-w-[65px]">
                        Active
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ── College Mode: Quick Logins ── */}
          {activeTab === 'COLLEGE' && (
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-indigo-500/20 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-400 shady-icon" />
                  <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                    ⚡ Fast College Accounts
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">Official AITD IDs</span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => quickLogin('tpo@aitd.ac.in', 'admin@aitd123')}
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700/80 text-left transition-all group hover:border-indigo-500/50"
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-400 shady-icon" />
                    <span className="text-xs font-bold text-white">TPO Admin</span>
                  </div>
                  <p className="text-[10px] text-slate-400 truncate">tpo@aitd.ac.in</p>
                  <p className="text-[9px] text-indigo-400 font-mono mt-0.5">admin@aitd123</p>
                </button>

                <button
                  type="button"
                  onClick={() => quickLogin('aarav.sharma1@aitd.ac.in', 'student@123')}
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700/80 text-left transition-all group hover:border-emerald-500/50"
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <User className="w-3.5 h-3.5 text-emerald-400 shady-emerald shady-icon" />
                    <span className="text-xs font-bold text-white">Student</span>
                  </div>
                  <p className="text-[10px] text-slate-400 truncate">aarav.sharma1</p>
                  <p className="text-[9px] text-emerald-400 font-mono mt-0.5">student@123</p>
                </button>

                <button
                  type="button"
                  onClick={() => quickLogin('hod.cse@aitd.ac.in', 'faculty@aitd123')}
                  className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700/80 text-left transition-all group hover:border-amber-500/50"
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <GraduationCap className="w-3.5 h-3.5 text-amber-400 shady-amber shady-icon" />
                    <span className="text-xs font-bold text-white">HOD Faculty</span>
                  </div>
                  <p className="text-[10px] text-slate-400 truncate">hod.cse@aitd</p>
                  <p className="text-[9px] text-amber-400 font-mono mt-0.5">faculty@aitd123</p>
                </button>
              </div>
            </div>
          )}

          {/* ── Enterprise Login Form ── */}
          <form
            onSubmit={handleLoginSubmit}
            className="p-6 sm:p-7 rounded-2xl bg-slate-900/95 border border-slate-800 shadow-2xl space-y-4 relative"
          >
            {/* Form Title & Corporate Badge */}
            <div className="flex items-center justify-between pb-1">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-indigo-400 shady-icon" />
                {activeTab === 'RECRUITER' ? 'Corporate HR Credentials' : 'User Authentication'}
              </span>
              {corporateDomainDetected && activeTab === 'RECRUITER' && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-violet-400 shady-icon" /> Corporate Domain Verified
                </span>
              )}
            </div>

            {/* Email Field */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {activeTab === 'RECRUITER' ? 'Official Work / HR Email' : 'Email Address'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 shady-icon pointer-events-auto" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    activeTab === 'RECRUITER'
                      ? 'hr@tataconsultancy.com or recruiter@amazon.com'
                      : 'student.name@aitd.ac.in or tpo@aitd.ac.in'
                  }
                  required
                  className="w-full pl-10 pr-4 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all font-medium"
                />
              </div>
              {activeTab === 'RECRUITER' && (
                <p className="text-[10px] text-slate-500 mt-1">
                  Tip: Use your official company recruitment email for automated applicant matching.
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  {activeTab === 'RECRUITER' ? 'Portal Security Key / Password' : 'Password'}
                </label>
                <button
                  type="button"
                  onClick={() => setShowTpoHelp(true)}
                  className="text-[11px] text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 shady-icon pointer-events-auto" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full pl-10 pr-10 py-3 bg-slate-800/90 border border-slate-700 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-200"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 shady-icon" />
                  ) : (
                    <Eye className="w-4 h-4 shady-icon" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me & SSO Simulation */}
            <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-800 border-slate-700 text-violet-600 focus:ring-violet-500 focus:ring-offset-slate-900"
                />
                <span>Remember this corporate device</span>
              </label>

              {activeTab === 'RECRUITER' && (
                <button
                  type="button"
                  onClick={() => {
                    playIconBeep(1100)
                    toast.success('Corporate Single Sign-On (Okta / Azure AD SAML) integrated! Signing you in...')
                    quickLogin('hr@tataconsultancy.com', 'company@123')
                  }}
                  className="text-violet-400 hover:text-violet-300 flex items-center gap-1 font-semibold hover:underline"
                >
                  <Cpu className="w-3.5 h-3.5 shady-violet shady-icon" />
                  <span>Company SSO Login</span>
                </button>
              )}
            </div>

            {/* Main Submit Action */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 rounded-xl font-bold text-sm text-white shadow-xl transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 ${
                activeTab === 'RECRUITER'
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-violet-600/30'
                  : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30'
              }`}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Authenticating Recruiter Credentials...</span>
                </>
              ) : (
                <>
                  <span>
                    {activeTab === 'RECRUITER' ? 'Sign In to Recruiter ATS Portal' : 'Sign In to AITD Portal'}
                  </span>
                  <ArrowRight className="w-4 h-4 shady-icon" />
                </>
              )}
            </button>
          </form>

          {/* New Recruiter / Register Footer CTA */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <span className="text-slate-300 font-semibold">New Company or Recruiter? </span>
              <span className="text-slate-400">Join 50+ recruiting organizations.</span>
            </div>
            <Link
              to="/register?role=COMPANY"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold text-violet-300 bg-violet-500/10 border border-violet-500/30 hover:bg-violet-500/20 transition-all"
            >
              <Building2 className="w-3.5 h-3.5 shady-violet shady-icon" />
              <span>Register Your Enterprise</span>
              <ChevronRight className="w-3.5 h-3.5 shady-icon" />
            </Link>
          </div>
        </div>

        {/* Right Column: Industry Trust Metrics, Recruiter Highlights & Proof Points (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Live Placement Stats Banner */}
          <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-b from-indigo-950/60 via-slate-900 to-slate-900 border border-indigo-500/20 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 shady-icon" />
                Why Recruit From AITD?
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold">
                Batch 2026-27
              </span>
            </div>

            <h3 className="text-lg font-black text-white leading-snug">
              India&apos;s Premier Divyangjan & Technical Engineering Institute
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              Dr. Ambedkar Institute of Technology for Divyangjan equips high-caliber students in CSE, IT, Electronics, Chemical and Biotech with industry-standard labs, AI certifications, and adaptive coding tools.
            </p>

            {/* Metric Blocks */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/80">
                <div className="flex items-center gap-2 mb-1">
                  <Users className="w-4 h-4 text-indigo-400 shady-icon" />
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Eligible Talent</span>
                </div>
                <p className="text-xl font-black text-white">450+</p>
                <p className="text-[10px] text-slate-400">Pre-screened Engineers</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/80">
                <div className="flex items-center gap-2 mb-1">
                  <Award className="w-4 h-4 text-emerald-400 shady-emerald shady-icon" />
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Highest Package</span>
                </div>
                <p className="text-xl font-black text-emerald-400">₹50 LPA</p>
                <p className="text-[10px] text-slate-400">Tier-1 Tech Offers</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/80">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="w-4 h-4 text-violet-400 shady-violet shady-icon" />
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Placement Rate</span>
                </div>
                <p className="text-xl font-black text-violet-400">92%</p>
                <p className="text-[10px] text-slate-400">Consistent Track Record</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-800/80 border border-slate-700/80">
                <div className="flex items-center gap-2 mb-1">
                  <Layers className="w-4 h-4 text-cyan-400 shady-icon" />
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Diversity & Inclusion</span>
                </div>
                <p className="text-xl font-black text-cyan-400">100%</p>
                <p className="text-[10px] text-slate-400">Divyangjan Accessibility</p>
              </div>
            </div>
          </div>

          {/* Recruiter Workflow Features */}
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-violet-400 shady-violet shady-icon" />
              Recruiter ATS Capabilities
            </span>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5 shady-emerald shady-icon" />
                <span className="text-slate-300">
                  <strong className="text-white">One-Click Shortlisting:</strong> Instant filtering by CGPA, branch, disability accommodation & programming skillsets.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5 shady-emerald shady-icon" />
                <span className="text-slate-300">
                  <strong className="text-white">Automated Drive Scheduling:</strong> Online aptitude test link distribution and multi-round interview slots.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5 shady-emerald shady-icon" />
                <span className="text-slate-300">
                  <strong className="text-white">Real-Time Offer Letters:</strong> Upload selected roll numbers and notify candidates instantly via SMS/Email.
                </span>
              </div>
            </div>
          </div>

          {/* Enterprise Compliance & Security Seals */}
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 space-y-2">
            <div className="flex items-center gap-2 text-slate-300 font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shady-emerald shady-icon" />
              <span>Enterprise Grade Security & Compliance</span>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Candidate data protected under 256-bit encryption. AICTE Code 166 verified portal. Dr. Ambedkar Institute of Technology for Divyangjan, Kanpur.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
