import React from 'react'

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'indigo', trend }) {
  const colorMap = {
    indigo: 'from-indigo-600/20 to-indigo-800/10 text-indigo-400 border-indigo-500/20',
    emerald: 'from-emerald-600/20 to-emerald-800/10 text-emerald-400 border-emerald-500/20',
    violet: 'from-violet-600/20 to-violet-800/10 text-violet-400 border-violet-500/20',
    amber: 'from-amber-600/20 to-amber-800/10 text-amber-400 border-amber-500/20',
    cyan: 'from-cyan-600/20 to-cyan-800/10 text-cyan-400 border-cyan-500/20',
    rose: 'from-rose-600/20 to-rose-800/10 text-rose-400 border-rose-500/20',
  }

  const badgeColor = colorMap[color] || colorMap.indigo

  return (
    <div className="bg-slate-900/70 border border-slate-800/90 rounded-2xl p-5 hover:border-slate-700/80 transition-all duration-300 shadow-lg shadow-black/20 group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">{title}</p>
          <p className="text-3xl font-extrabold text-white tracking-tight">{value}</p>
          {subtitle && <p className="text-xs text-slate-500 mt-1.5 font-medium">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl bg-gradient-to-br border ${badgeColor} group-hover:scale-110 transition-transform`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      {trend && (
        <div className="mt-3 pt-3 border-t border-slate-800/60 flex items-center gap-1.5 text-xs text-slate-400">
          <span className="text-emerald-400 font-semibold">{trend}</span>
          <span>vs previous batch</span>
        </div>
      )}
    </div>
  )
}
