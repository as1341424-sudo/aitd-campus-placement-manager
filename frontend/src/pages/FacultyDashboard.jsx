import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { analyticsAPI, deptAPI } from '../api'
import StatCard from '../components/StatCard'
import {
  GraduationCap,
  Users,
  Award,
  TrendingUp,
  Building,
  CheckCircle,
  FileSpreadsheet
} from 'lucide-react'

export default function FacultyDashboard() {
  const [selectedDept, setSelectedDept] = useState('CSE')

  const { data: depts } = useQuery({
    queryKey: ['departmentsList'],
    queryFn: async () => (await deptAPI.list()).data,
  })

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['facultyAnalytics', selectedDept],
    queryFn: async () => (await analyticsAPI.faculty({ department: selectedDept })).data,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/20 shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
            Faculty & Department HOD Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Academic Department Placement Statistics
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Dr. Ambedkar Institute of Technology for Divyangjan, Kanpur
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400 font-semibold">Select Department:</label>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3.5 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {depts?.map((d) => (
              <option key={d.code} value={d.code}>
                {d.code} - {d.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Registered Students"
          value={analytics?.total_students || 0}
          subtitle={`Department of ${selectedDept}`}
          icon={Users}
          color="indigo"
        />
        <StatCard
          title="Students Placed"
          value={analytics?.placed || 0}
          subtitle={`${analytics?.placement_rate || 0}% Placement Ratio`}
          icon={CheckCircle}
          color="emerald"
        />
        <StatCard
          title="Highest Package"
          value={`₹${analytics?.highest_package || 0} LPA`}
          subtitle="Top package in department"
          icon={Award}
          color="amber"
        />
        <StatCard
          title="Average Package"
          value={`₹${analytics?.avg_package || 0} LPA`}
          subtitle="Mean compensation"
          icon={TrendingUp}
          color="violet"
        />
      </div>

      {/* Batch-wise Placement Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
        <h2 className="text-base font-bold text-white">Batch-wise Placement Performance ({selectedDept})</h2>

        {!analytics?.batch_wise || analytics.batch_wise.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">No batch records found for {selectedDept}.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/60 text-slate-400 uppercase font-mono tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Graduation Batch</th>
                  <th className="p-3">Total Candidates</th>
                  <th className="p-3">Placed Candidates</th>
                  <th className="p-3">Placement Ratio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300 font-mono">
                {analytics.batch_wise.map((b) => {
                  const rate = b.total > 0 ? Math.round((b.placed / b.total) * 100) : 0
                  return (
                    <tr key={b.batch_year} className="hover:bg-slate-800/30">
                      <td className="p-3 font-bold text-indigo-400">Batch of {b.batch_year}</td>
                      <td className="p-3">{b.total}</td>
                      <td className="p-3 text-emerald-400 font-bold">{b.placed}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                            <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${rate}%` }}></div>
                          </div>
                          <span>{rate}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
