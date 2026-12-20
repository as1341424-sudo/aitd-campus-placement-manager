import React, { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { driveAPI, deptAPI, companyAPI } from '../api'
import StatusBadge from '../components/StatusBadge'
import {
  Briefcase,
  PlusCircle,
  Building,
  Calendar,
  X,
  Users,
  MapPin,
  Check
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminDrives() {
  const { user } = useAuthStore()
  const queryClient = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    company_id: '',
    job_title: '',
    job_description: '',
    job_type: 'FULL_TIME',
    package_lpa: '8.0',
    location: 'Noida / NCR',
    drive_date: '2026-11-15',
    application_deadline: '2026-11-10T23:59:00',
    min_cgpa: '6.5',
    min_tenth_pct: '60.0',
    min_twelfth_pct: '60.0',
    max_backlogs: 0,
    target_batch_year: 2026,
    eligible_branches: [],
    skills_required: 'Python, React, SQL',
    selection_process: 'Online Test, Technical Round, HR Round',
    status: 'OPEN',
  })

  const { data: drives, isLoading } = useQuery({
    queryKey: ['adminAllDrives'],
    queryFn: async () => (await driveAPI.list()).data,
  })

  const { data: companies, isLoading: companiesLoading, isError: companiesError } = useQuery({
    queryKey: ['allCompaniesList', user?.role, user?.id],
    queryFn: async () => user?.role === 'COMPANY' ? [(await companyAPI.profile()).data] : (await companyAPI.list()).data,
  })

  const { data: depts } = useQuery({
    queryKey: ['departmentsList'],
    queryFn: async () => (await deptAPI.list()).data,
  })

  const createMutation = useMutation({
    mutationFn: (data) => driveAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['adminAllDrives'])
      toast.success('Placement drive scheduled & broadcasted to eligible students!')
      setShowModal(false)
    },
    onError: (err) => {
      const apiErr = err.response?.data?.error
      const msg = Array.isArray(apiErr) ? apiErr[0] : apiErr
      toast.error(msg || 'Failed to create drive.')
    },
  })

  const handleBranchToggle = (deptId) => {
    setFormData((prev) => {
      const branches = prev.eligible_branches.includes(deptId)
        ? prev.eligible_branches.filter((id) => id !== deptId)
        : [...prev.eligible_branches, deptId]
      return { ...prev, eligible_branches: branches }
    })
  }

  const handleFormSubmit = (e) => {
    e.preventDefault()
    if (!formData.company_id) {
      toast.error('Please select a hiring company.')
      return
    }
    createMutation.mutate(formData)
  }

  const drivesList = drives?.results || drives || []

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-indigo-600" />
            Placement Drive Management
          </h1>
          <p className="text-xs text-slate-600">
            Publish recruitment campaigns, define cutoffs, and monitor institutional applicants.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all active:scale-95"
        >
          <PlusCircle className="w-4 h-4" />
          Create New Placement Drive
        </button>
      </div>

      {/* Drives Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin mx-auto"></div>
          </div>
        ) : drivesList.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">No drives registered yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/60 text-slate-400 uppercase font-mono tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3.5">Hiring Company</th>
                  <th className="p-3.5">Job Role</th>
                  <th className="p-3.5">Package</th>
                  <th className="p-3.5">Min CGPA</th>
                  <th className="p-3.5">Drive Date</th>
                  <th className="p-3.5">Applications</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {drivesList.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-semibold text-white">{d.company_name}</td>
                    <td className="p-3.5 font-bold text-indigo-400">
                      <Link to={`/drives/${d.id}`} className="hover:underline">
                        {d.job_title}
                      </Link>
                    </td>
                    <td className="p-3.5 font-bold text-emerald-400 font-mono">₹{d.package_lpa} LPA</td>
                    <td className="p-3.5 font-mono">{d.min_cgpa}</td>
                    <td className="p-3.5 font-mono">{d.drive_date}</td>
                    <td className="p-3.5 font-mono">
                      <span className="font-semibold text-white">{d.total_applications || 0}</span>
                      <span className="text-slate-500"> ({d.selected_count || 0} placed)</span>
                    </td>
                    <td className="p-3.5">
                      <StatusBadge status={d.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Drive Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-lg font-black text-white">Create New Placement Drive</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Company</label>
                  <select
                    required
                    value={formData.company_id}
                    onChange={(e) => setFormData({ ...formData, company_id: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-200"
                  >
                    <option value="">{companiesLoading ? 'Loading companies...' : companiesError ? 'Unable to load company' : 'Select Company'}</option>
                    {(companies?.results || companies || []).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.company_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Job Title</label>
                  <input
                    type="text"
                    required
                    value={formData.job_title}
                    onChange={(e) => setFormData({ ...formData, job_title: e.target.value })}
                    placeholder="e.g. Software Engineer"
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Job Description</label>
                <textarea
                  rows={3}
                  required
                  value={formData.job_description}
                  onChange={(e) => setFormData({ ...formData, job_description: e.target.value })}
                  placeholder="Responsibilities, stack, and candidate expectations..."
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-200 font-sans"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Package (LPA)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.package_lpa}
                    onChange={(e) => setFormData({ ...formData, package_lpa: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Min CGPA</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={formData.min_cgpa}
                    onChange={(e) => setFormData({ ...formData, min_cgpa: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Max Backlogs</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.max_backlogs}
                    onChange={(e) => setFormData({ ...formData, max_backlogs: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Drive Date</label>
                  <input
                    type="date"
                    required
                    value={formData.drive_date}
                    onChange={(e) => setFormData({ ...formData, drive_date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Location</label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-slate-200"
                  />
                </div>
              </div>

              {/* Branch Selector */}
              <div>
                <label className="block font-semibold text-slate-300 mb-1.5">Eligible Branches</label>
                <div className="flex flex-wrap gap-2">
                  {depts?.map((d) => {
                    const isSelected = formData.eligible_branches.includes(d.id)
                    return (
                      <button
                        type="button"
                        key={d.id}
                        onClick={() => handleBranchToggle(d.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                          isSelected
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {d.code} - {d.name}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold"
                >
                  {createMutation.isPending ? 'Publishing...' : 'Publish Drive'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
