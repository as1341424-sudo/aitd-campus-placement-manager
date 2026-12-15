import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { companyAPI, applicationAPI, driveAPI } from '../api'
import StatusBadge from '../components/StatusBadge'
import StatCard from '../components/StatCard'
import {
  Building2,
  Users,
  Briefcase,
  TrendingUp,
  Award,
  CheckCircle,
  XCircle,
  Clock,
  ExternalLink
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function CompanyDashboard() {
  const queryClient = useQueryClient()

  const { data: dashboard, isLoading } = useQuery({
    queryKey: ['companyDashboard'],
    queryFn: async () => (await companyAPI.dashboard()).data,
  })

  const { data: applications } = useQuery({
    queryKey: ['companyApplications'],
    queryFn: async () => (await applicationAPI.list()).data,
  })

  const statusMutation = useMutation({
    mutationFn: ({ appId, status }) => applicationAPI.updateStatus(appId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries(['companyDashboard'])
      queryClient.invalidateQueries(['companyApplications'])
      toast.success('Candidate status updated & student notified!')
    },
    onError: (err) => {
      toast.error('Failed to update status.')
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
    <div className="space-y-8">
      {/* Recruiter Header */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/20 shadow-xl">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
          Corporate Recruiter Portal
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
          AITD Talent Pipeline & Candidate Screening
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Manage your recruitment drives and progress student applicants through test and interview rounds.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Active Drives"
          value={dashboard?.open_drives || 0}
          subtitle="Open for student applications"
          icon={Briefcase}
          color="indigo"
        />
        <StatCard
          title="Total Applicants"
          value={dashboard?.total_applications || 0}
          subtitle="Received candidate profiles"
          icon={Users}
          color="cyan"
        />
        <StatCard
          title="Shortlisted"
          value={dashboard?.shortlisted || 0}
          subtitle="Passed preliminary screening"
          icon={TrendingUp}
          color="violet"
        />
        <StatCard
          title="Selected / Offers"
          value={dashboard?.selected || 0}
          subtitle="Hired AITD engineers"
          icon={Award}
          color="emerald"
        />
      </div>

      {/* Candidate Pipeline Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            Applicant Screening Pipeline
          </h2>
          <span className="text-xs text-slate-500">{appsList.length} total candidates</span>
        </div>

        {appsList.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">No applicants currently in your drive pipeline.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/60 text-slate-400 uppercase font-mono tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Candidate</th>
                  <th className="p-3">Branch & Roll</th>
                  <th className="p-3">CGPA</th>
                  <th className="p-3">AI Fit</th>
                  <th className="p-3">Current Stage</th>
                  <th className="p-3 text-right">Progress Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {appsList.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-3 font-semibold text-white">
                      {app.student_data?.full_name || 'Candidate'}
                      <p className="text-[10px] text-slate-500 font-mono">{app.student_data?.email}</p>
                    </td>
                    <td className="p-3 font-mono">
                      <span className="font-bold text-indigo-400">{app.student_data?.department_code}</span>
                      <span className="text-slate-500 block text-[10px]">{app.student_data?.roll_number}</span>
                    </td>
                    <td className="p-3 font-bold text-emerald-400 font-mono">
                      {app.student_data?.cgpa}
                    </td>
                    <td className="p-3 font-mono">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 font-bold border border-indigo-500/20">
                        {app.match_score}%
                      </span>
                    </td>
                    <td className="p-3">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="p-3 text-right">
                      <select
                        value={app.status}
                        onChange={(e) => statusMutation.mutate({ appId: app.id, status: e.target.value })}
                        className="px-2.5 py-1 bg-slate-800 border border-slate-700 rounded-lg text-xs font-semibold text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      >
                        <option value="APPLIED">Applied</option>
                        <option value="SHORTLISTED">Shortlist</option>
                        <option value="TEST">Aptitude Test</option>
                        <option value="INTERVIEW">Interview</option>
                        <option value="SELECTED">Select / Offer</option>
                        <option value="REJECTED">Reject</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
