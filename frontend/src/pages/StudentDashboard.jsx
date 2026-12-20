import React from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { studentAPI } from '../api'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import CompanyLogo from '../components/CompanyLogo'
import {
  Briefcase,
  CheckCircle,
  Clock,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Award,
  AlertTriangle,
  Building,
  UserCheck
} from 'lucide-react'

export default function StudentDashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['studentDashboard'],
    queryFn: async () => (await studentAPI.dashboard()).data,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto my-12 p-8 bg-slate-900 border border-slate-800 rounded-3xl text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto">
          <UserCheck className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-white">Complete Your Academic Profile</h2>
        <p className="text-xs text-slate-400">
          To access the placement dashboard, view eligible drives, and apply for jobs, please initialize your student profile first.
        </p>
        <Link
          to="/student/profile"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20"
        >
          Initialize Profile Now
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-indigo-500/20 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                AITD Student Portal
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
                {data?.placement_status === 'PLACED' ? 'Placed 🎉' : 'Active Seeker'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Welcome back to your Placement Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Your academic CGPA is <span className="text-emerald-400 font-semibold">{data?.cgpa}</span>. You currently have{' '}
              <span className="text-indigo-400 font-semibold">{data?.eligible_drives_count} active placement drives</span> matching your branch & criteria.
            </p>
          </div>

          <Link
            to="/student/resume-ai"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all flex-shrink-0"
          >
            <Sparkles className="w-4 h-4 text-violet-200" />
            AI Resume Analyzer
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Eligible Companies"
          value={data?.eligible_drives_count || 0}
          subtitle="Meets all requirements"
          icon={Briefcase}
          color="indigo"
        />
        <StatCard
          title="Total Applied"
          value={data?.total_applications || 0}
          subtitle="Submitted applications"
          icon={Clock}
          color="cyan"
        />
        <StatCard
          title="Shortlisted"
          value={data?.shortlisted || 0}
          subtitle="Passed initial screening"
          icon={TrendingUp}
          color="violet"
        />
        <StatCard
          title="Offers / Selected"
          value={data?.selected || 0}
          subtitle="Placement job offers"
          icon={Award}
          color="emerald"
        />
      </div>

      {/* Two Column Grid: Upcoming Drives + Application History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Eligible & Upcoming Placement Drives */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Building className="w-4 h-4 text-indigo-400" />
              Eligible Placement Drives
            </h2>
            <Link to="/drives" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1">
              View All ({data?.eligible_drives_count})
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {!data?.upcoming_drives || data.upcoming_drives.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No eligible drives open currently.</p>
            ) : (
              data.upcoming_drives.map((d) => (
                <div
                  key={d.id}
                  className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 hover:border-indigo-500/40 transition-all flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <CompanyLogo name={d.company_name} size="sm" />
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-white">{d.job_title}</p>
                      <p className="text-xs text-slate-400 font-medium">{d.company_name} • {d.location}</p>
                      <div className="flex items-center gap-2 pt-0.5">
                        <span className="text-[11px] font-extrabold text-emerald-400">₹{d.package_lpa} LPA</span>
                        <span className="text-[10px] text-slate-500">Min CGPA: {d.min_cgpa}</span>
                      </div>
                    </div>
                  </div>
                  <Link
                    to={`/drives/${d.id}`}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
                  >
                    View & Apply
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Applications Pipeline */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              Application Tracker
            </h2>
            <Link to="/student/applications" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1">
              Full History
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-3">
            {!data?.recent_applications || data.recent_applications.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No applications submitted yet. Browse drives and apply!</p>
            ) : (
              data.recent_applications.map((app) => (
                <div
                  key={app.id}
                  className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-bold text-white">{app.drive_data?.job_title}</p>
                    <p className="text-xs text-slate-400">{app.drive_data?.company_name}</p>
                    <p className="text-[10px] text-slate-500 mt-1 font-mono">
                      Applied: {new Date(app.applied_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right space-y-1.5">
                    <StatusBadge status={app.status} />
                    {app.match_score > 0 && (
                      <p className="text-[10px] text-indigo-400 font-semibold">
                        Match Score: {app.match_score}%
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
