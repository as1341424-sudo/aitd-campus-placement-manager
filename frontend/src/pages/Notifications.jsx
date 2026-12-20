import React from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { notificationAPI } from '../api'
import {
  Bell,
  CheckCircle2,
  Calendar,
  Briefcase,
  Award,
  Clock,
  Sparkles
} from 'lucide-react'
import toast from 'react-hot-toast'

export default function Notifications() {
  const queryClient = useQueryClient()

  const { data: notifications, isLoading } = useQuery({
    queryKey: ['notificationsList'],
    queryFn: async () => (await notificationAPI.list()).data,
  })

  const markAllMutation = useMutation({
    mutationFn: () => notificationAPI.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries(['notificationsList'])
      toast.success('All notifications marked as read.')
    },
  })

  const notifsList = notifications?.results || notifications || []

  const getIcon = (type) => {
    switch (type) {
      case 'DRIVE': return <Briefcase className="w-4 h-4 text-indigo-400" />
      case 'OFFER': return <Award className="w-4 h-4 text-emerald-400" />
      case 'INTERVIEW': return <Calendar className="w-4 h-4 text-amber-400" />
      default: return <Bell className="w-4 h-4 text-violet-400" />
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
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Bell className="w-6 h-6 text-indigo-600" />
            Institutional Alerts & Updates
          </h1>
          <p className="text-xs text-slate-600">
            Real-time notifications from the Training & Placement Cell and hiring partners.
          </p>
        </div>

        {notifsList.length > 0 && (
          <button
            onClick={() => markAllMutation.mutate()}
            className="text-xs text-indigo-600 hover:text-indigo-500 font-semibold"
          >
            Mark all as read
          </button>
        )}
      </div>

      {notifsList.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/60 border border-dashed border-slate-800 rounded-3xl space-y-2">
          <p className="text-sm text-slate-400">No notifications at this time.</p>
          <p className="text-xs text-slate-600">You will be alerted when new drives open or your applications update.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifsList.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-2xl border transition-all flex items-start gap-3.5 ${
                n.is_read
                  ? 'bg-slate-900/50 border-slate-800/80 text-slate-400'
                  : 'bg-slate-900 border-indigo-500/30 text-slate-200 shadow-md shadow-indigo-500/5'
              }`}
            >
              <div className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 flex-shrink-0 mt-0.5">
                {getIcon(n.notification_type)}
              </div>

              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className={`text-sm font-bold ${n.is_read ? 'text-slate-300' : 'text-white'}`}>
                    {n.title}
                  </h3>
                  <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(n.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs leading-relaxed">{n.message}</p>
                {n.link && (
                  <Link to={n.link} className="inline-block pt-1 text-xs text-indigo-400 hover:text-indigo-300 font-semibold underline">
                    View Associated Drive →
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
