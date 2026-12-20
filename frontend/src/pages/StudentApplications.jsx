import React from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { applicationAPI } from '../api'
import StatusBadge from '../components/StatusBadge'
import CompanyLogo from '../components/CompanyLogo'
import {
  FileText,
  Building,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  ArrowRight,
  ExternalLink
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function StudentApplications() {
  const queryClient = useQueryClient()

  const { data: applications, isLoading } = useQuery({
    queryKey: ['myApplications'],
    queryFn: async () => (await applicationAPI.list()).data,
  })

  const withdrawMutation = useMutation({
    mutationFn: (id) => applicationAPI.withdraw(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['myApplications'])
      toast.success('Application withdrawn successfully.')
    },
    onError: (err) => {
      toast.error(err.response?.data?.error || 'Failed to withdraw application.')
    },
  })

  const appsList = applications?.results || applications || []

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-indigo-600" />
            My Placement Applications
          </h1>
          <p className="text-xs text-slate-600">
            Real-time status tracking across every stage of the recruitment funnel.
          </p>
        </div>
      </div>

      {appsList.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/60 border border-dashed border-slate-800 rounded-3xl space-y-3">
          <p className="text-sm text-slate-400">You haven't submitted any applications yet.</p>
          <Link
            to="/drives"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white"
          >
            Explore Eligible Drives
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {appsList.map((app) => (
            <div
              key={app.id}
              className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all shadow-lg space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <CompanyLogo name={app.company_name || app.drive_data?.company_name} size="md" />
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                      {app.company_name || app.drive_data?.company_name}
                    </span>
                    <h3 className="text-base font-bold text-white">
                      {app.drive_data?.job_title}
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                      <span>Package: <strong className="text-emerald-400">₹{app.drive_data?.package_lpa} LPA</strong></span>
                      <span>•</span>
                      <span>Applied: {new Date(app.applied_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={app.status} />
                  {app.match_score > 0 && (
                    <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                      Match: {app.match_score}%
                    </span>
                  )}
                </div>
              </div>

              {/* Recruitment Pipeline Status Stepper */}
              <div className="p-4 bg-slate-800/40 rounded-xl border border-slate-800 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Application Lifecycle Stage:
                </p>
                <div className="flex items-center gap-2 text-xs font-mono">
                  {['APPLIED', 'SHORTLISTED', 'TEST', 'INTERVIEW', 'SELECTED'].map((step, idx) => {
                    const isPassed = ['SHORTLISTED', 'TEST', 'INTERVIEW', 'SELECTED'].includes(app.status) && idx <= 1 ||
                      ['TEST', 'INTERVIEW', 'SELECTED'].includes(app.status) && idx <= 2 ||
                      ['INTERVIEW', 'SELECTED'].includes(app.status) && idx <= 3 ||
                      app.status === 'SELECTED' && idx <= 4
                    const isCurrent = app.status === step

                    return (
                      <React.Fragment key={step}>
                        <div
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                            isCurrent
                              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                              : isPassed
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-slate-800 text-slate-500'
                          }`}
                        >
                          {step}
                        </div>
                        {idx < 4 && <span className="text-slate-600">→</span>}
                      </React.Fragment>
                    )
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/60">
                <Link
                  to={`/drives/${app.drive_data?.id || app.drive}`}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
                >
                  View Job Details
                  <ExternalLink className="w-3 h-3" />
                </Link>

                {app.status !== 'SELECTED' && app.status !== 'REJECTED' && app.status !== 'WITHDRAWN' && (
                  <button
                    onClick={() => {
                      if (window.confirm('Are you sure you want to withdraw your application?')) {
                        withdrawMutation.mutate(app.id)
                      }
                    }}
                    className="text-xs text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    Withdraw Application
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
