import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { driveAPI, deptAPI } from '../api'
import StatusBadge from '../components/StatusBadge'
import CompanyLogo from '../components/CompanyLogo'
import {
  Briefcase,
  Search,
  Building,
  MapPin,
  Calendar,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  XCircle
} from 'lucide-react'

export default function DrivesList() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDept, setSelectedDept] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')

  const { data: depts } = useQuery({
    queryKey: ['departmentsList'],
    queryFn: async () => (await deptAPI.list()).data,
  })

  const { data: drives, isLoading } = useQuery({
    queryKey: ['placementDrivesList', selectedDept, selectedStatus],
    queryFn: async () => {
      const params = {}
      if (selectedDept) params.department = selectedDept
      if (selectedStatus) params.status = selectedStatus
      return (await driveAPI.list(params)).data
    },
  })

  const drivesList = drives?.results || drives || []
  const filtered = drivesList.filter((d) => {
    const q = searchTerm.toLowerCase()
    return (
      d.job_title?.toLowerCase().includes(q) ||
      d.company_name?.toLowerCase().includes(q) ||
      d.location?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-indigo-600" />
            Campus Placement Drives
          </h1>
          <p className="text-xs text-slate-600">
            Explore recruitment opportunities registered with AITD Training & Placement Cell.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-900/80 border border-slate-800 rounded-2xl">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by role, company, or city..."
            className="w-full pl-10 pr-4 py-2 bg-slate-800/80 border border-slate-700/80 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          className="px-3.5 py-2 bg-slate-800/80 border border-slate-700/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Academic Branches</option>
          {depts?.map((d) => (
            <option key={d.code} value={d.code}>
              {d.code} - {d.name}
            </option>
          ))}
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3.5 py-2 bg-slate-800/80 border border-slate-700/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Statuses</option>
          <option value="OPEN">Open for Applications</option>
          <option value="UPCOMING">Upcoming Drives</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </div>

      {/* Drives Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center min-h-[30vh]">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/40 border border-dashed border-slate-800 rounded-2xl">
          <p className="text-sm text-slate-400">No placement drives found matching current filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((d) => (
            <div
              key={d.id}
              className="bg-slate-900/80 border border-slate-800/90 hover:border-slate-700 rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 shadow-lg shadow-black/20 hover:-translate-y-1 group"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <CompanyLogo name={d.company_name} size="md" />
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                        {d.company_name}
                      </span>
                      <h3 className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">
                        {d.job_title}
                      </h3>
                    </div>
                  </div>
                  <StatusBadge status={d.status} />
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-lg font-black text-emerald-400">₹{d.package_lpa} LPA</span>
                  <span className="text-xs text-slate-500 font-medium">({d.job_type?.replace('_', ' ')})</span>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2">
                  {d.job_description}
                </p>

                {/* Eligibility Summary Box */}
                <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-800/80 text-[11px] text-slate-300 space-y-1 font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Min CGPA:</span>
                    <span className="font-semibold text-slate-200">{d.min_cgpa}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Max Backlogs:</span>
                    <span className="font-semibold text-slate-200">{d.max_backlogs} allowed</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Target Batch:</span>
                    <span className="font-semibold text-indigo-400">{d.target_batch_year}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  <span>{d.location}</span>
                </div>

                <Link
                  to={`/drives/${d.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 transition-all"
                >
                  Details & Check
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
