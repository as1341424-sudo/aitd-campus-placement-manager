import React from 'react'

export default function CompanyLogo({ name, size = 'md', className = '' }) {
  const norm = (name || '').toLowerCase()

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-16 h-16 text-lg',
  }
  const s = sizeClasses[size] || sizeClasses.md
  const [failedLogo, setFailedLogo] = React.useState('')
  const logoFiles = { microsoft: 'microsoft.svg', accenture: 'accenture.svg', 'tata consultancy': 'tcs.svg', tcs: 'tcs.svg', infosys: 'infosys.svg', pwc: 'pwc.png', wipro: 'wipro.svg', hcl: 'hcltech.svg', capgemini: 'capgemini.svg', ntpc: 'ntpc.png', amazon: 'amazon.png', tvs: 'tvs.png', 'tech mahindra': 'techmahindra.png', techm: 'techmahindra.png' }
  const logoFile = Object.entries(logoFiles).find(([key]) => norm.includes(key))?.[1]
  if (logoFile && failedLogo !== logoFile) return <div className={`${s} rounded-xl bg-white flex items-center justify-center p-1.5 ${className}`}><img src={`${import.meta.env.BASE_URL}company-logos/${logoFile}`} alt={`${name} logo`} className="w-full h-full object-contain" onError={() => setFailedLogo(logoFile)} /></div>

  // 0. Microsoft
  if (norm.includes('microsoft')) {
    return (
      <div className={`${s} rounded-2xl bg-white flex items-center justify-center p-1.5 shadow-md ${className}`}>
        <div className="grid grid-cols-2 gap-0.5 w-full h-full p-0.5">
          <div className="bg-[#F25022] rounded-sm" />
          <div className="bg-[#7FBA00] rounded-sm" />
          <div className="bg-[#00A4EF] rounded-sm" />
          <div className="bg-[#FFB900] rounded-sm" />
        </div>
      </div>
    )
  }

  // 1. Amazon
  if (norm.includes('amazon')) {
    return (
      <div className={`${s} rounded-2xl bg-slate-900 border border-amber-500/30 flex flex-col items-center justify-center p-1.5 shadow-md ${className}`}>
        <span className="font-black tracking-tighter text-white leading-none text-[10px]">amazon</span>
        <svg viewBox="0 0 40 12" className="w-5 h-1.5 text-amber-400 fill-current">
          <path d="M2 3 Q 20 12 38 3 Q 20 9 2 3 Z" />
        </svg>
      </div>
    )
  }

  // 2. TCS / Tata Consultancy
  if (norm.includes('tata') || norm.includes('tcs')) {
    return (
      <div className={`${s} rounded-2xl bg-gradient-to-br from-blue-700 to-indigo-900 border border-blue-400/40 flex flex-col items-center justify-center text-white shadow-md shadow-blue-500/10 ${className}`}>
        <span className="text-[9px] font-black tracking-widest leading-none">TATA</span>
        <span className="text-[7px] font-bold text-cyan-300 tracking-wider">TCS</span>
      </div>
    )
  }

  // 3. Infosys
  if (norm.includes('infosys')) {
    return (
      <div className={`${s} rounded-2xl bg-gradient-to-br from-[#007cc3] to-[#00558f] border border-cyan-400/30 flex items-center justify-center text-white font-extrabold shadow-md ${className}`}>
        <span className="text-[10px] tracking-tight italic font-black">infy</span>
      </div>
    )
  }

  // 4. Wipro
  if (norm.includes('wipro')) {
    return (
      <div className={`${s} rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center p-1 relative overflow-hidden shadow-md ${className}`}>
        <div className="flex gap-0.5 items-center">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
        </div>
      </div>
    )
  }

  // 5. Accenture
  if (norm.includes('accenture')) {
    return (
      <div className={`${s} rounded-2xl bg-gradient-to-br from-purple-700 to-indigo-950 border border-purple-500/40 flex items-center justify-center text-white font-black shadow-md ${className}`}>
        <span className="text-purple-400 font-extrabold text-sm">&gt;</span>
      </div>
    )
  }

  // 6. HCL
  if (norm.includes('hcl')) {
    return (
      <div className={`${s} rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-700 border border-cyan-400/40 flex items-center justify-center text-white font-black shadow-md ${className}`}>
        <span className="text-[10px] tracking-widest font-extrabold">HCL</span>
      </div>
    )
  }

  // 7. Cognizant
  if (norm.includes('cognizant')) {
    return (
      <div className={`${s} rounded-2xl bg-gradient-to-br from-[#0033a0] to-[#001f66] border border-blue-400/40 flex items-center justify-center text-white font-black shadow-md ${className}`}>
        <span className="text-xs font-black text-cyan-300">C</span>
      </div>
    )
  }

  // 8. Capgemini
  if (norm.includes('capgemini')) {
    return (
      <div className={`${s} rounded-2xl bg-gradient-to-br from-[#0070ad] to-[#004f7c] border border-cyan-300/40 flex items-center justify-center text-white shadow-md ${className}`}>
        <span className="text-sm font-black text-white">♠</span>
      </div>
    )
  }

  // 9. PwC
  if (norm.includes('pwc') || norm.includes('pricewaterhouse')) {
    return (
      <div className={`${s} rounded-2xl bg-gradient-to-br from-[#D04A02] to-[#9e3800] border border-orange-400/40 flex items-center justify-center text-white font-black shadow-md ${className}`}>
        <span className="text-[10px] font-black">PwC</span>
      </div>
    )
  }

  // 10. TVS
  if (norm.includes('tvs')) {
    return (
      <div className={`${s} rounded-2xl bg-gradient-to-br from-red-700 to-red-900 border border-red-400/40 flex items-center justify-center text-white font-black shadow-md ${className}`}>
        <span className="text-[9px] font-black">TVS</span>
      </div>
    )
  }

  // 11. Tech Mahindra
  if (norm.includes('tech mahindra') || norm.includes('mahindra')) {
    return (
      <div className={`${s} rounded-2xl bg-gradient-to-br from-red-600 to-rose-900 border border-red-500/40 flex items-center justify-center text-white font-black shadow-md ${className}`}>
        <span className="text-[9px] font-black tracking-tighter">TM</span>
      </div>
    )
  }

  // 12. Flipkart
  if (norm.includes('flipkart')) {
    return (
      <div className={`${s} rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 border border-amber-400/40 flex items-center justify-center text-amber-300 font-black shadow-md ${className}`}>
        <span className="text-xs italic font-extrabold">f</span>
      </div>
    )
  }

  // 13. L&T / LTIMindtree
  if (norm.includes('l&t') || norm.includes('lti') || norm.includes('mindtree')) {
    return (
      <div className={`${s} rounded-2xl bg-gradient-to-br from-blue-900 to-slate-900 border border-blue-400/40 flex items-center justify-center text-blue-300 font-black shadow-md ${className}`}>
        <span className="text-[9px] font-black">L&T</span>
      </div>
    )
  }

  // 14. NTPC
  if (norm.includes('ntpc')) {
    return (
      <div className={`${s} rounded-2xl bg-gradient-to-br from-blue-800 to-emerald-900 border border-emerald-400/40 flex items-center justify-center text-white font-black shadow-md ${className}`}>
        <span className="text-[8px] font-bold text-emerald-300">NTPC</span>
      </div>
    )
  }

  // 15. BHEL
  if (norm.includes('bhel')) {
    return (
      <div className={`${s} rounded-2xl bg-gradient-to-br from-indigo-900 to-blue-950 border border-blue-400/40 flex items-center justify-center text-white font-black shadow-md ${className}`}>
        <span className="text-[8px] font-bold text-cyan-300">BHEL</span>
      </div>
    )
  }

  // 16. BSNL
  if (norm.includes('bsnl')) {
    return (
      <div className={`${s} rounded-2xl bg-gradient-to-br from-blue-700 to-blue-950 border border-blue-300/40 flex items-center justify-center text-white font-black shadow-md ${className}`}>
        <span className="text-[8px] font-black text-amber-300">BSNL</span>
      </div>
    )
  }

  // 17. Growup
  if (norm.includes('growup') || norm.includes('grow up')) {
    return (
      <div className={`${s} rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-900 border border-emerald-400/40 flex items-center justify-center text-white font-black shadow-md ${className}`}>
        <span className="text-[9px] font-black text-emerald-200">GU</span>
      </div>
    )
  }

  // 18. Pie Infocomm
  if (norm.includes('pie')) {
    return (
      <div className={`${s} rounded-2xl bg-gradient-to-br from-violet-700 to-purple-900 border border-violet-400/40 flex items-center justify-center text-white font-black shadow-md ${className}`}>
        <span className="text-[9px] font-black text-violet-200">PIE</span>
      </div>
    )
  }

  // Default fallback with initials
  const initials = (name || 'Co')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')

  return (
    <div className={`${s} rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/80 flex items-center justify-center text-indigo-300 font-extrabold shadow-md ${className}`}>
      <span className="text-[11px]">{initials}</span>
    </div>
  )
}
