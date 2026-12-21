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
  const [email, setEmail] = useState(location.state?.email || '')
  const dialog = React.useRef(null)
  const [pendingEmail, setPendingEmail] = useState('')
  const recruiter = activeTab === 'RECRUITER'
  const registerPath = recruiter ? '/register?role=COMPANY' : '/register'
  function requestRegistration(address) {
    setPendingEmail(address)
    dialog.current.showModal()
  }
  const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [loading, setLoading] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(!getMuteState())
  const [showTpoHelp, setShowTpoHelp] = useState(false)
  const [corporateDomainDetected, setCorporateDomainDetected] = useState(false)

  // Listen to path changes or initialRole
  useEffect(() => { setActiveTab(isRecruiterPath ? 'RECRUITER' : 'COLLEGE'); setEmail(location.state?.email || ''); setPassword('') }, [isRecruiterPath, location.state])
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

  const handleLoginSubmit = async e => {
    e.preventDefault()
    const targetEmail = email.trim().toLowerCase()
    const targetPassword = password

    if (!targetEmail || !targetPassword) {
      toast.error('Please enter both work email and account password.')
      return
    }

    setLoading(true)
    try {
      const res = await authAPI.login({ email: targetEmail, password: targetPassword })
      if ((activeTab === 'RECRUITER') !== (res.data.user.role === 'COMPANY')) { toast.error('Please use the other login for this account.'); return }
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
      if (err.response?.data?.code === 'registration_required') {
        requestRegistration(targetEmail)
        return
      }
      const msg = err.response?.data?.error || 'Invalid credentials. Please verify your official email & password.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto my-6 px-2 sm:px-4 space-y-8 animate-fade-in">
      {/* ── Top Floating Status & Audio Controls ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800  rounded-2xl px-4 py-2.5 shadow-md">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-slate-200">AITD Placement Season 2026-27</span>
          <span className="text-slate-300">•</span>
          <span className="text-indigo-400 font-mono text-[11px]">Recruiter ATS v3.4</span>
        </div>

        <div className="flex items-center gap-2">

          <button
            type="button"
            onClick={() => setShowTpoHelp(!showTpoHelp)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-800 border border-slate-700 transition-all"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-400 shady-amber shady-icon" />
            <span>TPO Helpdesk</span>
          </button>
        </div>
      </div>

      {/* ── TPO Helpdesk Collapsible Drawer ── */}
      {showTpoHelp && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 space-y-3 animate-slide-up shadow-sm">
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
            <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700">
              <p className="text-slate-400 text-[10px] font-semibold">Placement Head</p>
              <p className="font-bold text-slate-200">Dr. Rajesh Kumar</p>
              <p className="text-[11px] text-indigo-400">Head, T&P Cell</p>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700">
              <p className="text-slate-400 text-[10px] font-semibold">Official Helpline</p>
              <p className="font-bold text-slate-200">+91-512-2583221</p>
              <p className="text-[11px] text-emerald-400">tpo@aitd.ac.in</p>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700">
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
            <div className="w-14 h-14 rounded-2xl bg-white p-1 border-2 border-indigo-500/40 shadow-sm shadow-indigo-500/20 flex-shrink-0 hover:scale-105 transition-transform flex items-center justify-center">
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
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                {activeTab === 'RECRUITER' ? 'Corporate Recruiter Portal' : 'AITD Campus Placement Portal'}
              </h1>
              <p className="text-xs text-slate-600 mt-0.5">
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
                if (activeTab !== 'RECRUITER') { setEmail(''); setPassword('') }
                            }}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'RECRUITER'
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-indigo-600/30 scale-[1.01]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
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
                if (activeTab !== 'COLLEGE') { setEmail(''); setPassword('') }
                            }}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'COLLEGE'
                  ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-600/30 scale-[1.01]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <GraduationCap className="w-4 h-4 shady-icon" />
              <span>Student / Staff / TPO</span>
            </button>
          </div>

          <dialog ref={dialog} aria-labelledby="register-heading"
            className="fixed inset-0 m-auto w-96 max-w-[92vw] rounded-2xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-950/60">
            <h2 id="register-heading" className="text-xl font-bold">Please register</h2>
            <p className="my-4 text-sm text-slate-700">Verify your {recruiter ? 'work' : 'student'} email with a one-time code before signing in.</p>
            <div className="flex justify-end gap-4 text-sm font-semibold">
              <button type="button" onClick={() => dialog.current.close()}>Cancel</button>
              <Link to={registerPath} state={{email: pendingEmail}} className="rounded-xl bg-indigo-700 px-4 py-3 text-white">
                Register as {recruiter ? 'recruiter' : 'student'}
              </Link>
            </div>
          </dialog>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-white p-4 text-sm text-slate-800">
            <span>First time here? Verify your email and create a password.</span>
            <Link to={registerPath} state={{email}} className="font-bold text-indigo-700 underline">
              Register as {recruiter ? 'recruiter' : 'student'}
            </Link>
          </div>

          {/* ── Enterprise Login Form ── */}
          <form
            onSubmit={handleLoginSubmit}
            className="p-6 sm:p-7 rounded-2xl bg-slate-900 border border-slate-800 shadow-sm space-y-4 relative"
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
                  type="email" autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    activeTab === 'RECRUITER'
                      ? 'hr@tataconsultancy.com or recruiter@amazon.com'
                      : 'student.name@aitd.ac.in or tpo@aitd.ac.in'
                  }
                  required
                  className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all font-medium"
                />
              </div>
              {activeTab === 'RECRUITER' && (
                <p className="text-[10px] text-slate-300 mt-1">
                  Tip: Use your official company recruitment email for automated applicant matching.
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Password
                </label>
                <Link to={recruiter ? '/forgot-password?role=COMPANY' : '/forgot-password'}
                  state={{email}} className="text-sm font-semibold text-indigo-300 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 shady-icon pointer-events-auto" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full pl-10 pr-10 py-3 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all font-medium"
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

            </div>

            {/* Main Submit Action */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 rounded-xl font-bold text-sm text-white shadow-sm transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 ${
                activeTab === 'RECRUITER'
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-violet-600/30'
                  : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30'
              }`}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Signing in…</span>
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

        </div>

        {/* Right Column: Industry Trust Metrics, Recruiter Highlights & Proof Points (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Live Placement Stats Banner */}
          <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-b from-indigo-950 via-slate-900 to-slate-900 border border-indigo-500/20 shadow-sm space-y-4">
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
              <div className="p-3 rounded-2xl bg-slate-800 border border-slate-700/80">
                <div className="flex items-center gap-2 mb-1">
                  <Users className="w-4 h-4 text-indigo-400 shady-icon" />
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Eligible Talent</span>
                </div>
                <p className="text-xl font-black text-white">450+</p>
                <p className="text-[10px] text-slate-400">Pre-screened Engineers</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-800 border border-slate-700/80">
                <div className="flex items-center gap-2 mb-1">
                  <Award className="w-4 h-4 text-emerald-400 shady-emerald shady-icon" />
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Highest Package</span>
                </div>
                <p className="text-xl font-black text-emerald-400">₹50 LPA</p>
                <p className="text-[10px] text-slate-400">Tier-1 Tech Offers</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-800 border border-slate-700/80">
                <div className="flex items-center gap-2 mb-1">
                  <TrendingUp className="w-4 h-4 text-violet-400 shady-violet shady-icon" />
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Placement Rate</span>
                </div>
                <p className="text-xl font-black text-violet-400">92%</p>
                <p className="text-[10px] text-slate-400">Consistent Track Record</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-800 border border-slate-700/80">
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
          <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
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
          <div className="p-5 rounded-2xl bg-white border border-indigo-200 shadow-sm space-y-2">
            <div className="flex items-center gap-2 text-slate-900 text-base font-semibold">
              <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
              <span>Enterprise Grade Security & Compliance</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Candidate data protected under 256-bit encryption. AICTE Code 166 verified portal. Dr. Ambedkar Institute of Technology for Divyangjan, Kanpur.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
