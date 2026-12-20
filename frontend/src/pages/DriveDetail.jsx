import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { driveAPI, applicationAPI } from '../api'
import { useAuthStore } from '../store/authStore'
import StatusBadge from '../components/StatusBadge'
import CompanyLogo from '../components/CompanyLogo'
import {
  Briefcase,
  Building,
  MapPin,
  Calendar,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Sparkles,
  ArrowLeft,
  Send
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function DriveDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [applying, setApplying] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [applied, setApplied] = useState(false)

  // Fetch drive details
  const { data: drive, isLoading: driveLoading } = useQuery({
    queryKey: ['driveDetail', id],
    queryFn: async () => (await driveAPI.get(id)).data,
  })

  // Check student eligibility (only if user is student)
  const { data: eligibility, isLoading: eligLoading } = useQuery({
    queryKey: ['checkEligibility', id],
    queryFn: async () => {
      if (user?.role !== 'STUDENT') return null
      return (await driveAPI.checkEligibility(id)).data
    },
    enabled: user?.role === 'STUDENT',
  })

  const handleApply = async () => {
    setApplying(true)
    try {
      await applicationAPI.apply(id, { cover_letter: coverLetter })
      setApplied(true)
      toast.success('Application submitted successfully to Training & Placement Cell!')
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to submit application.'
      toast.error(msg)
    } finally {
      setApplying(false)
    }
  }

  if (driveLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
      </div>
    )
  }

  if (!drive) {
    return (
      <div className="text-center py-16 space-y-3">
        <p className="text-slate-400">Placement drive not found.</p>
        <button onClick={() => navigate('/drives')} className="text-xs text-indigo-400 font-semibold underline">
          Back to Drives
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Placement Drives
      </button>

      {/* Hero Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <CompanyLogo name={drive.company_name} size="xl" className="flex-shrink-0 mt-1" />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                  {drive.company_name}
                </span>
                <StatusBadge status={drive.status} />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {drive.job_title}
              </h1>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-3">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  {drive.location}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  Drive Date: {drive.drive_date}
                </span>
              </p>
            </div>
          </div>

          <div className="sm:text-right">
            <span className="text-xs uppercase font-bold text-slate-500 block">Offered Package</span>
            <span className="text-3xl font-black text-emerald-400">₹{drive.package_lpa} LPA</span>
          </div>
        </div>
      </div>

      {/* Automatic Eligibility Engine Analysis Card (Student View) */}
      {user?.role === 'STUDENT' && eligibility && (
        <div
          className={`p-6 rounded-2xl border transition-all ${
            eligibility.is_eligible
              ? 'bg-emerald-950/20 border-emerald-500/40 shadow-lg shadow-emerald-500/5'
              : 'bg-rose-950/20 border-rose-500/40 shadow-lg shadow-rose-500/5'
          }`}
        >
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                {eligibility.is_eligible ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-400" />
                )}
                <h2 className="text-base font-extrabold text-white">
                  Automatic Eligibility Engine Result
                </h2>
              </div>
              <p className="text-xs text-slate-300">
                Calculated against your verified academic record at Dr. Ambedkar Institute of Technology for Divyangjan.
              </p>
            </div>

            <div className="text-right">
              <span
                className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${
                  eligibility.is_eligible
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                }`}
              >
                {eligibility.is_eligible ? 'Eligible to Apply ✓' : 'Ineligible ✗'}
              </span>
              {eligibility.match_score > 0 && (
                <p className="text-[11px] font-bold text-indigo-300 mt-1">
                  AI Fit Score: {eligibility.match_score}%
                </p>
              )}
            </div>
          </div>

          {/* Breakdown checklist */}
          <div className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-800/80 space-y-2 text-xs font-mono">
            {eligibility.is_eligible ? (
              <div className="flex items-center gap-2 text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>You meet all academic cutoffs, branch criteria, and backlog policies for this recruitment drive.</span>
              </div>
            ) : (
              eligibility.reasons?.map((reason, idx) => (
                <div key={idx} className="flex items-center gap-2 text-rose-300">
                  <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                  <span>{reason}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {/* Job Description */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-3">
            <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider text-indigo-400">
              Role & Job Description
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {drive.job_description}
            </p>
          </div>

          {/* Selection Process & Skills */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider text-violet-400">
              Selection Rounds & Required Competencies
            </h2>
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-1">Recruitment Pipeline:</p>
              <p className="text-xs text-slate-300 font-mono bg-slate-800/50 p-2.5 rounded-xl border border-slate-700/60">
                {drive.selection_process || 'Aptitude Test -> Technical Interview -> HR Round'}
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-400 mb-2">Required Skills:</p>
              <div className="flex flex-wrap gap-1.5">
                {drive.skills_required?.split(',').map((s, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20"
                  >
                    {s.trim()}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Application Submission Form */}
          {user?.role === 'STUDENT' && (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider text-emerald-400">
                Submit Your Application
              </h2>

              {applied ? (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-center space-y-1">
                  <p className="text-sm font-bold text-emerald-400">Application Submitted Successfully!</p>
                  <p className="text-xs text-slate-400">The TPO will notify you regarding test dates & interview slots.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Cover Note / Remarks (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      placeholder="Mention your relevant coursework, internships, or why you are a strong fit..."
                      className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans"
                    />
                  </div>

                  <button
                    onClick={handleApply}
                    disabled={applying || (eligibility && !eligibility.is_eligible)}
                    className="w-full py-3 rounded-xl font-bold text-sm bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white shadow-lg shadow-indigo-600/30 transition-all active:scale-95 flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    {applying ? 'Submitting...' : 'Apply for this Placement Drive'}
                  </button>

                  {eligibility && !eligibility.is_eligible && (
                    <p className="text-[11px] text-rose-400 text-center font-medium">
                      Note: You cannot submit an application because your academic record does not satisfy the company's minimum cutoffs.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar Summary */}
        <div className="space-y-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3 text-xs">
            <h3 className="font-bold text-slate-200 uppercase tracking-wider text-slate-400">
              Eligibility Thresholds
            </h3>

            <div className="space-y-2 font-mono">
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-500">Min CGPA:</span>
                <span className="font-bold text-white">{drive.min_cgpa}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-500">10th Cutoff:</span>
                <span className="font-bold text-white">{drive.min_tenth_pct}%</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-500">12th Cutoff:</span>
                <span className="font-bold text-white">{drive.min_twelfth_pct}%</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-500">Allowed Backlogs:</span>
                <span className="font-bold text-white">{drive.max_backlogs}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-500">Target Batch:</span>
                <span className="font-bold text-indigo-400">{drive.target_batch_year}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-2 text-xs">
            <h3 className="font-bold text-slate-200 uppercase tracking-wider text-slate-400">
              Key Deadlines
            </h3>
            <p className="text-slate-400">
              Application Deadline:{' '}
              <span className="text-slate-200 font-semibold">
                {new Date(drive.application_deadline).toLocaleString()}
              </span>
            </p>
            <p className="text-slate-400">
              Drive Conduction Date:{' '}
              <span className="text-slate-200 font-semibold">{drive.drive_date}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
