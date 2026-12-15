import React from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { analyticsAPI } from '../api'
import StatCard from '../components/StatCard'
import {
  Users,
  Building,
  Briefcase,
  TrendingUp,
  Award,
  CheckCircle,
  FileSpreadsheet,
  PlusCircle,
  BarChart3
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from 'recharts'

export default function AdminDashboard() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['adminAnalytics'],
    queryFn: async () => (await analyticsAPI.admin()).data,
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
      </div>
    )
  }

  const deptData = analytics?.department_stats || []

  const pieData = analytics?.application_status_breakdown
    ? Object.entries(analytics.application_status_breakdown).map(([name, value]) => ({
        name,
        value,
      }))
    : []

  const COLORS = ['#6366f1', '#8b5cf6', '#10b981', '#f43f5e', '#64748b']

  return (
    <div className="space-y-8">
      {/* TPO Command Center Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/20 shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
            Training & Placement Office (TPO) Control Room
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Institutional Placement Intelligence
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Dr. Ambedkar Institute of Technology for Divyangjan, Kanpur • Session 2025–26
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/drives"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all active:scale-95"
          >
            <PlusCircle className="w-4 h-4" />
            Create Drive
          </Link>
          <Link
            to="/admin/students"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-all"
          >
            <Users className="w-4 h-4" />
            Students Directory
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Placement Rate"
          value={`${analytics?.placement_percentage || 0}%`}
          subtitle={`${analytics?.students_placed || 0} of ${analytics?.total_students || 0} placed`}
          icon={TrendingUp}
          color="emerald"
        />
        <StatCard
          title="Highest Package"
          value={`₹${analytics?.highest_package_lpa || 0} LPA`}
          subtitle="Top corporate offer"
          icon={Award}
          color="amber"
        />
        <StatCard
          title="Average Package"
          value={`₹${analytics?.avg_package_lpa || 0} LPA`}
          subtitle="Across all departments"
          icon={CheckCircle}
          color="indigo"
        />
        <StatCard
          title="Recruitment Partners"
          value={analytics?.total_companies || 0}
          subtitle={`${analytics?.active_drives || 0} active drives`}
          icon={Building}
          color="violet"
        />
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Placement Rate Bar Chart */}
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-400" />
                Department-wise Placement Success Rate (%)
              </h2>
              <p className="text-xs text-slate-500">Percentage of batch successfully placed with corporate offers</p>
            </div>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="department" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} unit="%" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                  itemStyle={{ color: '#818cf8' }}
                  formatter={(value) => [`${value}%`, 'Placement Rate']}
                />
                <Bar dataKey="rate" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Application Stage Breakdown Pie Chart */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-white">Application Distribution</h2>
            <p className="text-xs text-slate-500">Breakdown of candidate applications by stage</p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap gap-2 justify-center">
            {pieData.map((item, idx) => (
              <div key={item.name} className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                <span>{item.name}: {item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Department Breakdown Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
        <h2 className="text-base font-bold text-white">Departmental Placement Records</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-800/60 text-slate-400 uppercase font-mono tracking-wider">
              <tr>
                <th className="p-3 rounded-l-xl">Branch Code</th>
                <th className="p-3">Department Name</th>
                <th className="p-3">Total Candidates</th>
                <th className="p-3">Placed</th>
                <th className="p-3 rounded-r-xl">Placement Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {deptData.map((d) => (
                <tr key={d.department} className="hover:bg-slate-800/30 transition-colors">
                  <td className="p-3 font-bold text-indigo-400 font-mono">{d.department}</td>
                  <td className="p-3 font-semibold text-white">{d.name}</td>
                  <td className="p-3">{d.total}</td>
                  <td className="p-3 text-emerald-400 font-semibold">{d.placed}</td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${d.rate}%` }}></div>
                      </div>
                      <span className="font-bold font-mono">{d.rate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
