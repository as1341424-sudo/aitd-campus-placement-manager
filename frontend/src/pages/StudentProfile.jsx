import React, { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { studentAPI, deptAPI } from '../api'
import { UserCheck, Save, Sparkles, AlertCircle, FileText, Upload } from 'lucide-react'
import toast from 'react-hot-toast'

export default function StudentProfile() {
  const [formData, setFormData] = useState({
    roll_number: '',
    phone: '',
    department: '',
    course: 'BTECH',
    batch_year: 2026,
    current_semester: 7,
    cgpa: '7.5',
    tenth_percentage: '75.0',
    twelfth_percentage: '75.0',
    diploma_percentage: '',
    active_backlogs: 0,
    total_backlogs: 0,
    skills: '',
    github_url: '',
    linkedin_url: '',
    city: 'Kanpur',
    state: 'Uttar Pradesh',
  })
  const [saving, setSaving] = useState(false)
  const [isExisting, setIsExisting] = useState(false)

  // Fetch departments list
  const { data: depts } = useQuery({
    queryKey: ['departmentsList'],
    queryFn: async () => (await deptAPI.list()).data,
  })

  // Fetch current profile
  const { data: profile, isLoading } = useQuery({
    queryKey: ['studentProfile'],
    queryFn: async () => {
      try {
        const res = await studentAPI.profile()
        return res.data
      } catch (e) {
        return null
      }
    },
  })

  useEffect(() => {
    if (profile) {
      setIsExisting(true)
      setFormData({
        roll_number: profile.roll_number || '',
        phone: profile.phone || '',
        department: profile.department || '',
        course: profile.course || 'BTECH',
        batch_year: profile.batch_year || 2026,
        current_semester: profile.current_semester || 7,
        cgpa: profile.cgpa || '',
        tenth_percentage: profile.tenth_percentage || '',
        twelfth_percentage: profile.twelfth_percentage || '',
        diploma_percentage: profile.diploma_percentage || '',
        active_backlogs: profile.active_backlogs ?? 0,
        total_backlogs: profile.total_backlogs ?? 0,
        skills: profile.skills || '',
        github_url: profile.github_url || '',
        linkedin_url: profile.linkedin_url || '',
        city: profile.city || '',
        state: profile.state || '',
      })
    }
  }, [profile])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      ...formData,
      diploma_percentage: formData.diploma_percentage === '' ? null : formData.diploma_percentage,
    }
    try {
      if (isExisting) {
        await studentAPI.updateProfile(payload)
        toast.success('Academic profile updated successfully!')
      } else {
        await studentAPI.createProfile(payload)
        setIsExisting(true)
        toast.success('Academic profile initialized!')
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to save profile.'
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-indigo-600" />
            Academic & Placement Profile
          </h1>
          <p className="text-xs text-slate-600">
            Keep your credentials accurate. The eligibility engine evaluates these metrics for every placement drive.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Academic Details Card */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider text-indigo-400">
            1. Institutional & Academic Identification
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Roll / Enrollment Number</label>
              <input
                type="text"
                required
                value={formData.roll_number}
                onChange={(e) => setFormData({ ...formData, roll_number: e.target.value })}
                placeholder="e.g. 26CSE105"
                className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Department / Branch</label>
              <select
                required
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Select Branch</option>
                {depts?.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} - {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Course Program</label>
              <select
                value={formData.course}
                onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="BTECH">B.Tech (4 Years)</option>
                <option value="MTECH">M.Tech (2 Years)</option>
                <option value="DIPLOMA">Diploma Wing (3 Years)</option>
                <option value="BCA">BCA</option>
                <option value="MCA">MCA</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Graduation Batch Year</label>
              <input
                type="number"
                required
                value={formData.batch_year}
                onChange={(e) => setFormData({ ...formData, batch_year: parseInt(e.target.value) || 2026 })}
                className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Current Semester</label>
              <input
                type="number"
                min="1"
                max="8"
                required
                value={formData.current_semester}
                onChange={(e) => setFormData({ ...formData, current_semester: parseInt(e.target.value) || 1 })}
                className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Phone</label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="10 digit mobile"
                className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Scores & Eligibility Metrics */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider text-emerald-400">
            2. Academic Scores & Backlog Status
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Current CGPA (Out of 10)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                required
                value={formData.cgpa}
                onChange={(e) => setFormData({ ...formData, cgpa: e.target.value })}
                placeholder="e.g. 8.42"
                className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm font-bold text-emerald-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">10th Percentage (%)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                required
                value={formData.tenth_percentage}
                onChange={(e) => setFormData({ ...formData, tenth_percentage: e.target.value })}
                placeholder="e.g. 88.5"
                className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">12th Percentage (%)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                required
                value={formData.twelfth_percentage}
                onChange={(e) => setFormData({ ...formData, twelfth_percentage: e.target.value })}
                placeholder="e.g. 82.0"
                className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Active Backlogs</label>
              <input
                type="number"
                min="0"
                required
                value={formData.active_backlogs}
                onChange={(e) => setFormData({ ...formData, active_backlogs: parseInt(e.target.value) || 0 })}
                className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm font-bold text-amber-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Technical Skills & Portfolio Links */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider text-violet-400">
            3. Technical Skills & Portfolio
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Skills (Comma Separated for AI Matching)
            </label>
            <textarea
              rows={3}
              value={formData.skills}
              onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              placeholder="e.g. Python, React, Django, SQL, Machine Learning, Docker, Git"
              className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Tip: The AI Match Engine reads these tags to calculate compatibility percentages with company job openings.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">GitHub Profile URL</label>
              <input
                type="url"
                value={formData.github_url}
                onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
                placeholder="https://github.com/username"
                className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">LinkedIn Profile URL</label>
              <input
                type="url"
                value={formData.linkedin_url}
                onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
                placeholder="https://linkedin.com/in/username"
                className="w-full px-3.5 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-xl font-bold text-sm bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all active:scale-95 flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Profile Changes'}
        </button>
      </form>
    </div>
  )
}
