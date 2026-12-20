import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { studentAPI, deptAPI } from '../api'
import StatusBadge from '../components/StatusBadge'
import {
  Users,
  Search,
  Filter,
  Download,
  GraduationCap,
  Sparkles,
  ArrowUpDown
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminStudents() {
  const [search, setSearch] = useState('')
  const [dept, setDept] = useState('')
  const [minCgpa, setMinCgpa] = useState('')
  const [maxBacklogs, setMaxBacklogs] = useState('')
  const [placementStatus, setPlacementStatus] = useState('')

  const { data: depts } = useQuery({
    queryKey: ['departmentsList'],
    queryFn: async () => (await deptAPI.list()).data,
  })

  const { data: students, isLoading } = useQuery({
    queryKey: ['adminStudentsList', dept, minCgpa, maxBacklogs, placementStatus, search],
    queryFn: async () => {
      const params = {}
      if (dept) params.department = dept
      if (minCgpa) params.min_cgpa = minCgpa
      if (maxBacklogs !== '') params.max_backlogs = maxBacklogs
      if (placementStatus) params.placement_status = placementStatus
      if (search) params.search = search
      return (await studentAPI.list(params)).data
    },
  })

  const studentList = students?.results || students || []

  const exportCSV = () => {
    if (studentList.length === 0) {
      toast.error('No students to export.')
      return
    }
    const headers = ['Roll Number', 'Full Name', 'Email', 'Department', 'Course', 'Batch', 'CGPA', 'Backlogs', 'Status']
    const rows = studentList.map((s) => [
      s.roll_number,
      s.full_name,
      s.email,
      s.department_code,
      s.course,
      s.batch_year,
      s.cgpa,
      s.active_backlogs,
      s.placement_status,
    ])
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `aitd_students_placement_export.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast.success('Student dataset exported to CSV!')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-600" />
            Student Master Directory
          </h1>
          <p className="text-xs text-slate-600">
            Comprehensive student academic & placement records with multi-factor filtering.
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-all active:scale-95 shadow-sm"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          Export to CSV
        </button>
      </div>

      {/* Advanced Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 p-4 bg-slate-900/80 border border-slate-800 rounded-2xl">
        <div className="relative sm:col-span-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, roll..."
            className="w-full pl-9 pr-3 py-2 bg-slate-800/80 border border-slate-700/80 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <select
          value={dept}
          onChange={(e) => setDept(e.target.value)}
          className="px-3 py-2 bg-slate-800/80 border border-slate-700/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Branches</option>
          {depts?.map((d) => (
            <option key={d.code} value={d.code}>
              {d.code}
            </option>
          ))}
        </select>

        <input
          type="number"
          step="0.1"
          placeholder="Min CGPA (e.g. 7.0)"
          value={minCgpa}
          onChange={(e) => setMinCgpa(e.target.value)}
          className="px-3 py-2 bg-slate-800/80 border border-slate-700/80 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <input
          type="number"
          placeholder="Max Backlogs"
          value={maxBacklogs}
          onChange={(e) => setMaxBacklogs(e.target.value)}
          className="px-3 py-2 bg-slate-800/80 border border-slate-700/80 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <select
          value={placementStatus}
          onChange={(e) => setPlacementStatus(e.target.value)}
          className="px-3 py-2 bg-slate-800/80 border border-slate-700/80 rounded-xl text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Statuses</option>
          <option value="ACTIVE">Seeking Placement</option>
          <option value="PLACED">Placed</option>
          <option value="HIGHER_STUDIES">Higher Studies</option>
        </select>
      </div>

      {/* Students Data Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mx-auto"></div>
          </div>
        ) : studentList.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            No students found matching current search & filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/60 text-slate-400 uppercase font-mono tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3.5">Roll Number</th>
                  <th className="p-3.5">Student Name</th>
                  <th className="p-3.5">Branch</th>
                  <th className="p-3.5">Batch</th>
                  <th className="p-3.5">CGPA</th>
                  <th className="p-3.5">Backlogs</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {studentList.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-bold font-mono text-indigo-400">{s.roll_number}</td>
                    <td className="p-3.5">
                      <p className="font-semibold text-white">{s.full_name}</p>
                      <p className="text-[10px] text-slate-500">{s.email}</p>
                    </td>
                    <td className="p-3.5 font-mono">{s.department_code}</td>
                    <td className="p-3.5 font-mono">{s.batch_year}</td>
                    <td className="p-3.5 font-bold text-emerald-400 font-mono">{s.cgpa}</td>
                    <td className="p-3.5 font-mono">
                      <span className={s.active_backlogs > 0 ? 'text-amber-400 font-bold' : 'text-slate-400'}>
                        {s.active_backlogs}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          s.placement_status === 'PLACED'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                        }`}
                      >
                        {s.placement_status}
                      </span>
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
