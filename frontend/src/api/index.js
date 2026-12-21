import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach access token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config
    if (err.response?.status === 401 && original.url !== '/auth/login/' && !original._retry) {
      original._retry = true
      try {
        const refresh = localStorage.getItem('refresh_token')
        const { data } = await axios.post('/api/auth/refresh/', { refresh })
        localStorage.setItem('access_token', data.access)
        original.headers.Authorization = `Bearer ${data.access}`
        return api(original)
      } catch {
        localStorage.clear()
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

// ── Auth
export const authAPI = {
  login: (data) => api.post('/auth/login/', data),
  register: (data) => api.post('/auth/register/', data),
  requestReset: (data) => api.post('/auth/forgot-password/', data),
  resetPassword: (data) => api.post('/auth/reset-password/', data),
  sendOTP: (data) => api.post('/auth/send-otp/', data),
  me: () => api.get('/auth/me/'),
  changePassword: (data) => api.post('/auth/change-password/', data),
}

// ── Departments
export const deptAPI = {
  list: () => api.get('/departments/'),
}

// ── Student
export const studentAPI = {
  profile: () => api.get('/student/profile/'),
  createProfile: (data) => api.post('/student/profile/', data),
  updateProfile: (data) => api.put('/student/profile/', data),
  list: (params) => api.get('/student/list/', { params }),
  detail: (id) => api.get(`/student/profile/${id}/`),
  dashboard: () => api.get('/student/dashboard/'),
  projects: () => api.get('/student/projects/'),
  addProject: (data) => api.post('/student/projects/', data),
  deleteProject: (id) => api.delete(`/student/projects/${id}/`),
  certifications: () => api.get('/student/certifications/'),
  addCertification: (data) => api.post('/student/certifications/', data),
  internships: () => api.get('/student/internships/'),
  addInternship: (data) => api.post('/student/internships/', data),
}

// ── Company
export const companyAPI = {
  profile: () => api.get('/company/profile/'),
  createProfile: (data) => api.post('/company/profile/', data),
  updateProfile: (data) => api.put('/company/profile/', data),
  list: () => api.get('/company/list/'),
  dashboard: () => api.get('/company/dashboard/'),
  verify: (id) => api.post(`/company/${id}/verify/`),
}

// ── Drives
export const driveAPI = {
  list: (params) => api.get('/drives/', { params }),
  get: (id) => api.get(`/drives/${id}/`),
  create: (data) => api.post('/drives/create/', data),
  update: (id, data) => api.put(`/drives/${id}/update/`, data),
  checkEligibility: (id) => api.get(`/drives/${id}/check-eligibility/`),
  eligibleStudents: (id) => api.get(`/drives/${id}/eligible-students/`),
}

// ── Applications
export const applicationAPI = {
  list: () => api.get('/applications/'),
  apply: (driveId, data) => api.post(`/applications/apply/${driveId}/`, data),
  get: (id) => api.get(`/applications/${id}/`),
  updateStatus: (id, data) => api.patch(`/applications/${id}/status/`, data),
  withdraw: (id) => api.post(`/applications/${id}/withdraw/`),
}

// ── Notifications
export const notificationAPI = {
  list: () => api.get('/notifications/'),
  markRead: (id) => api.post(`/notifications/${id}/read/`),
  markAllRead: () => api.post('/notifications/read-all/'),
}

// ── Analytics
export const analyticsAPI = {
  admin: () => api.get('/analytics/admin/'),
  faculty: (params) => api.get('/analytics/faculty/', { params }),
  trends: () => api.get('/analytics/placement-trends/'),
}

// ── Announcements
export const announcementAPI = {
  list: () => api.get('/announcements/'),
  create: (data) => api.post('/announcements/create/', data),
}

export default api
