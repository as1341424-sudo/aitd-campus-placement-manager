import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { authAPI } from '../api'
import { useAuthStore } from '../store/authStore'
import {
  User,
  Building,
  Mail,
  Lock,
  Phone,
  KeyRound,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  RefreshCw
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function Register() {
  const [searchParams] = useSearchParams()
  const requestedRole = searchParams.get('role')?.toUpperCase() === 'COMPANY' ? 'COMPANY' : 'STUDENT'
  const [role, setRole] = useState(requestedRole)
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    otp: '',
    password: '',
    password2: '',
  })
  const [loading, setLoading] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const [otpSending, setOtpSending] = useState(false)
  const [otpVerified, setOtpVerified] = useState(false)
  const [otpVerifying, setOtpVerifying] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const [receivedOtp, setReceivedOtp] = useState('')

  const { login } = useAuthStore()
  const navigate = useNavigate()

  // Countdown timer for resend OTP
  useEffect(() => {
    let timer
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((c) => c - 1)
      }, 1000)
    }
    return () => clearInterval(timer)
  }, [countdown])

  // Handle Send OTP
  const handleSendOTP = async () => {
    const cleanPhone = formData.phone.replace(/\D/g, '')
    if (cleanPhone.length < 10) {
      toast.error('Please enter a valid 10-digit mobile number first.')
      return
    }

    setOtpSending(true)
    try {
      const res = await authAPI.sendOTP({ phone: cleanPhone })
      setOtpSent(true)
      setOtpVerified(false)
      setCountdown(60)
      if (res.data.otp) {
        setReceivedOtp(res.data.otp)
      }
      toast.success(res.data.message || 'OTP sent to your phone number!')
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to send OTP. Please check your number.'
      toast.error(msg)
    } finally {
      setOtpSending(false)
    }
  }

  // Handle Verify OTP
  const handleVerifyOTP = async () => {
    const cleanPhone = formData.phone.replace(/\D/g, '')
    if (!formData.otp || formData.otp.length < 6) {
      toast.error('Please enter the 6-digit OTP code.')
      return
    }

    setOtpVerifying(true)
    try {
      const res = await authAPI.verifyOTP({ phone: cleanPhone, otp: formData.otp })
      if (res.data.verified) {
        setOtpVerified(true)
        toast.success('Mobile number verified successfully!')
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Invalid OTP code. Please try again.'
      toast.error(msg)
    } finally {
      setOtpVerifying(false)
    }
  }

  // Auto-fill OTP helper for quick testing
  const handleAutoFillOtp = () => {
    if (receivedOtp) {
      setFormData((prev) => ({ ...prev, otp: receivedOtp }))
      toast.success('OTP auto-filled!')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (formData.password !== formData.password2) {
      toast.error('Passwords do not match.')
      return
    }

    if (role === 'STUDENT' && !otpVerified) {
      toast.error('Please verify your mobile number with the OTP before submitting.')
      return
    }

    setLoading(true)
    try {
      const res = await authAPI.register({
        ...formData,
        phone: formData.phone.replace(/\D/g, '').slice(-10),
        role,
      })
      login(res.data.user, res.data.access, res.data.refresh)
      toast.success('Account created successfully! Welcome to AITD.')

      if (role === 'STUDENT') {
        navigate('/student/profile')
      } else if (role === 'COMPANY') {
        navigate('/company/profile')
      } else {
        navigate('/')
      }
    } catch (err) {
      const errors = err.response?.data
      if (typeof errors === 'object') {
        const msg = Object.entries(errors)
          .map(([k, v]) => `${Array.isArray(v) ? v.join(' ') : v}`)
          .join('\n')
        toast.error(msg || 'Registration failed.')
      } else {
        toast.error('Registration failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto my-10 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-16 h-16 rounded-full bg-white p-1 border-2 border-indigo-400/50 flex items-center justify-center mx-auto shadow-xl shadow-indigo-600/20 hover:scale-105 transition-transform">
          <img
            src="/aitd-logo.png"
            alt="AITD Kanpur Official Logo"
            className="w-full h-full object-contain rounded-full"
          />
        </div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Create AITD Account</h1>
        <p className="text-xs text-slate-600">
          Register with mobile OTP verification for secure student placement access
        </p>
      </div>

      {/* Role Selector Tabs */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-slate-900 border border-slate-800 rounded-2xl">
        <button
          type="button"
          onClick={() => {
            setRole('STUDENT')
            setOtpSent(false)
            setOtpVerified(false)
          }}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
            role === 'STUDENT'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <User className="w-4 h-4" />
          Student Account
        </button>
        <button
          type="button"
          onClick={() => {
            setRole('COMPANY')
            setOtpSent(false)
            setOtpVerified(false)
          }}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
            role === 'COMPANY'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Building className="w-4 h-4" />
          Recruiter / Company
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
        {/* Name inputs */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">First Name</label>
            <input
              type="text"
              required
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              placeholder={role === 'STUDENT' ? 'e.g. Rahul' : 'e.g. Anita'}
              className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Last Name</label>
            <input
              type="text"
              required
              value={formData.last_name}
              onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              placeholder={role === 'STUDENT' ? 'e.g. Sharma' : 'e.g. Verma'}
              className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">
            {role === 'STUDENT' ? 'AITD College Email' : 'Official HR / Company Email'}
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder={role === 'STUDENT' ? 'student.name@aitd.ac.in' : 'hr@company.com'}
              className="w-full pl-10 pr-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Phone Number with OTP Feature for Students */}
        {role === 'STUDENT' && (
          <div className="space-y-3 p-3.5 rounded-xl bg-slate-800/40 border border-indigo-500/20">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                <Phone className="w-3.5 h-3.5 text-indigo-400" />
                Mobile Number (for OTP Verification)
              </label>
              {otpVerified && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                  <CheckCircle2 className="w-3 h-3" />
                  Verified
                </span>
              )}
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-2.5 text-xs font-semibold text-slate-400">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  required
                  disabled={otpVerified}
                  value={formData.phone}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '')
                    setFormData({ ...formData, phone: val })
                    if (otpVerified) setOtpVerified(false)
                  }}
                  placeholder="10-digit number"
                  className="w-full pl-11 pr-3.5 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
                />
              </div>

              {!otpVerified && (
                <button
                  type="button"
                  onClick={handleSendOTP}
                  disabled={otpSending || countdown > 0 || formData.phone.length < 10}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white transition-all whitespace-nowrap active:scale-95 disabled:opacity-50 flex items-center gap-1.5"
                >
                  {otpSending ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : countdown > 0 ? (
                    `Resend in ${countdown}s`
                  ) : otpSent ? (
                    'Resend OTP'
                  ) : (
                    'Send OTP'
                  )}
                </button>
              )}
            </div>

            {/* OTP Input Field */}
            {otpSent && !otpVerified && (
              <div className="space-y-2 pt-1 border-t border-slate-700/60">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold text-indigo-300 flex items-center gap-1">
                    <KeyRound className="w-3 h-3" />
                    Enter 6-Digit OTP
                  </label>
                  {receivedOtp && (
                    <button
                      type="button"
                      onClick={handleAutoFillOtp}
                      className="text-[10px] text-emerald-400 hover:underline font-mono flex items-center gap-1"
                    >
                      <Sparkles className="w-2.5 h-2.5" /> Auto-fill Demo OTP ({receivedOtp})
                    </button>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={formData.otp}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 6)
                      setFormData({ ...formData, otp: val })
                    }}
                    placeholder="e.g. 735692"
                    className="flex-1 px-3.5 py-2 bg-slate-800 border border-indigo-500/40 rounded-xl text-sm text-center font-mono tracking-widest text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOTP}
                    disabled={otpVerifying || formData.otp.length < 6}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white transition-all active:scale-95 disabled:opacity-50"
                  >
                    {otpVerifying ? 'Verifying...' : 'Verify OTP'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Password */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="At least 8 characters"
              className="w-full pl-10 pr-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Confirm Password */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Confirm Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="password"
              required
              value={formData.password2}
              onChange={(e) => setFormData({ ...formData, password2: e.target.value })}
              placeholder="Confirm matching password"
              className="w-full pl-10 pr-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || (role === 'STUDENT' && !otpVerified)}
          className="w-full py-3 rounded-xl font-bold text-sm bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? 'Creating Account...' : 'Create Account'}
          <ArrowRight className="w-4 h-4" />
        </button>

        {role === 'STUDENT' && !otpVerified && (
          <p className="text-[11px] text-center text-amber-400/90 flex items-center justify-center gap-1.5 font-medium">
            <AlertCircle className="w-3.5 h-3.5" />
            Verify mobile number with OTP to enable account creation
          </p>
        )}
      </form>

      <div className="text-center text-xs text-slate-600">
        Already registered?{' '}
        <Link to="/login" className="text-indigo-600 hover:text-indigo-500 font-semibold underline">
          Sign In
        </Link>
      </div>
    </div>
  )
}
