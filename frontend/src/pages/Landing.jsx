import React from 'react'
import { Link } from 'react-router-dom'
import CompanyLogo from '../components/CompanyLogo'
import {
  CheckCircle,
  GraduationCap,
  Building,
  TrendingUp,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Award,
  Users,
  ExternalLink,
  MapPin,
  Globe,
  Mail,
  BookOpen,
  Zap,
  Briefcase,
  BarChart3,
  Clock,
} from 'lucide-react'

const RECRUITERS = [
  { name: 'Microsoft', short: 'Microsoft', industry: 'Technology', badge: '₹50 LPA', highlight: true },
  { name: 'Accenture', short: 'Accenture', industry: 'Strategy & Tech', badge: '₹4.5 LPA', highlight: false },
  { name: 'Tata Consultancy Services', short: 'TCS', industry: 'IT & Software', badge: 'Mass Recruiter', highlight: false },
  { name: 'Infosys', short: 'Infosys', industry: 'IT Services', badge: 'Mass Recruiter', highlight: false },
  { name: 'PwC', short: 'PwC', industry: 'Consulting', badge: '₹6 LPA', highlight: false },
  { name: 'Wipro', short: 'Wipro', industry: 'IT & Consulting', badge: 'Active', highlight: false },
  { name: 'HCL Technologies', short: 'HCL', industry: 'Technology', badge: 'Active', highlight: false },
  { name: 'Amazon', short: 'Amazon', industry: 'Cloud & E-Commerce', badge: 'Top Offer', highlight: false },
  { name: 'Capgemini', short: 'Capgemini', industry: 'Consulting', badge: '₹6 LPA', highlight: false },
  { name: 'TVS Motors', short: 'TVS', industry: 'Core Engineering', badge: '₹8 LPA', highlight: false },
  { name: 'Tech Mahindra', short: 'TechM', industry: 'Telecom & Tech', badge: 'Active', highlight: false },
  { name: 'NTPC Limited', short: 'NTPC', industry: 'PSU / Energy', badge: 'Govt PSU', highlight: false },
]

const DEPT_PLACEMENTS = [
  { branch: 'CSE', full: 'Computer Science Engineering', placed: 49, color: 'bg-indigo-500', pct: 98 },
  { branch: 'IT', full: 'Information Technology', placed: 42, color: 'bg-violet-500', pct: 90 },
  { branch: 'EL', full: 'Electronics Engineering', placed: 25, color: 'bg-cyan-500', pct: 78 },
  { branch: 'CHE', full: 'Chemical Engineering', placed: 24, color: 'bg-amber-500', pct: 75 },
  { branch: 'BT', full: 'Bio Technology', placed: 9, color: 'bg-emerald-500', pct: 60 },
]

export default function Landing() {
  return (
    <div className="landing-light space-y-14 py-6">

      {/* ── Hero ── */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 p-8 sm:p-14 text-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(99,102,241,0.28),rgba(255,255,255,0))]" />
        <div className="relative z-10 max-w-4xl mx-auto space-y-6">
          <div className="flex flex-col items-center gap-3">
            <a
              href="https://aitd.ac.in"
              target="_blank"
              rel="noopener noreferrer"
              className="w-24 h-24 rounded-full bg-white p-1.5 shadow-2xl shadow-indigo-500/30 border-4 border-indigo-500/40 hover:scale-105 hover:border-indigo-400/70 transition-all"
              title="Visit AITD Official Website"
            >
              <img src="/aitd-logo.png" alt="AITD Kanpur" className="w-full h-full object-contain rounded-full" />
            </a>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              Official Training &amp; Placement Automation Platform
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Campus Placement Portal
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-violet-300 to-indigo-200 bg-clip-text text-transparent">
              Dr. Ambedkar Institute of Technology for Divyangjan
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto">
            Bridging students, top recruiters, and faculty with automatic eligibility verification, AI-powered matching, and real-time placement tracking — built for AITD Kanpur.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/recruiter/login"
              className="px-6 py-3.5 rounded-xl font-extrabold text-sm bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-xl shadow-violet-600/30 transition-all active:scale-95 flex items-center gap-2 group"
            >
              <Building className="w-4 h-4 text-violet-300 shady-violet shady-icon" />
              <span>Corporate Recruiter Portal</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shady-icon" />
            </Link>
            <Link
              to="/login"
              className="px-6 py-3.5 rounded-xl font-bold text-sm bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-600/30 transition-all active:scale-95 flex items-center gap-2"
            >
              Student / College Sign In <ArrowRight className="w-4 h-4 shady-icon" />
            </Link>
            <Link
              to="/register?role=COMPANY"
              className="px-5 py-3.5 rounded-xl font-bold text-sm bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 transition-all active:scale-95"
            >
              Register Enterprise
            </Link>
            <a
              href="https://aitd.ac.in"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-3.5 rounded-xl font-semibold text-sm bg-emerald-700/20 hover:bg-emerald-700/30 border border-emerald-500/40 text-emerald-300 transition-all active:scale-95 flex items-center gap-2"
            >
              <Globe className="w-4 h-4 shady-icon" /> AITD Website
            </a>
          </div>

          <div className="pt-1 flex items-center justify-center gap-4 text-xs">
            <Link to="/recruiter/login" className="text-violet-400 hover:text-violet-300 font-semibold underline flex items-center gap-1">
              🏢 Recruiter ATS 1-Click Login (TCS, Infosys, Amazon)
            </Link>
            <span className="text-slate-600">•</span>
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 underline font-medium">
              ⚡ TPO &amp; Student Logins
            </Link>
          </div>
        </div>
      </section>

      {/* ── Real Placement Stats ── */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Highest Package', value: '₹50 LPA', sub: 'Microsoft — CSE 2024', icon: Award, color: 'text-amber-400', ring: 'border-amber-500/20 bg-amber-500/5' },
          { label: 'Average Package', value: '₹4–5 LPA', sub: 'All Branches 2024', icon: TrendingUp, color: 'text-emerald-400', ring: 'border-emerald-500/20 bg-emerald-500/5' },
          { label: 'Students Placed', value: '149+', sub: 'Batch of 2024', icon: Users, color: 'text-indigo-400', ring: 'border-indigo-500/20 bg-indigo-500/5' },
          { label: 'Placement Rate', value: '~90%', sub: 'Eligible Students', icon: GraduationCap, color: 'text-violet-400', ring: 'border-violet-500/20 bg-violet-500/5' },
        ].map((s, i) => {
          const Icon = s.icon
          return (
            <div key={i} className={`border rounded-2xl p-5 hover:scale-[1.02] transition-all ${s.ring}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{s.label}</span>
                <Icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-white">{s.value}</p>
              <p className="text-xs text-slate-500 mt-1">{s.sub}</p>
            </div>
          )
        })}
      </section>

      {/* ── Branch-Wise Placement ── */}
      <section className="bg-slate-900/60 border border-slate-800 rounded-3xl p-7 sm:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold mb-2">
              <BarChart3 className="w-3.5 h-3.5" /> Placement Data 2024
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">Branch-wise Placement Breakdown</h2>
            <p className="text-xs text-slate-500 mt-1">Source: AITD Kanpur Official Placement Report (Batch 2024)</p>
          </div>
          <a
            href="https://aitd.ac.in"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-semibold border border-indigo-500/30 px-3 py-1.5 rounded-xl hover:bg-indigo-500/10 transition-all flex-shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5" /> View Official Data
          </a>
        </div>
        <div className="space-y-3">
          {DEPT_PLACEMENTS.map((d, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-10 text-[10px] font-black text-slate-400 flex-shrink-0">{d.branch}</div>
              <div className="flex-1 bg-slate-800 rounded-full h-2 overflow-hidden">
                <div className={`${d.color} h-2 rounded-full`} style={{ width: `${d.pct}%` }} />
              </div>
              <div className="text-xs font-bold text-slate-300 w-20 text-right flex-shrink-0">{d.placed} placed</div>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-500 border-t border-slate-800 pt-3">Total: 149 students placed across 5 departments in the 2024 placement season.</p>
      </section>

      {/* ── Eligibility Engine Demo ── */}
      <section className="bg-slate-900/60 border border-slate-800 rounded-3xl p-7 sm:p-10 space-y-7">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5" /> Core Academic Engine
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Automated Multi-Constraint Eligibility System
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            No manual spreadsheet filtering. Instant CGPA, 10th/12th, backlog, branch, and batch verification.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-6 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white">Eligible Candidate</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">ELIGIBLE ✓</span>
            </div>
            <ul className="text-xs text-slate-300 space-y-1.5 font-mono">
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" /> CGPA: 8.42 ≥ 7.00 Required</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" /> 10th &amp; 12th: 85% ≥ 60% Cutoff</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" /> Active Backlogs: 0 (Max 0)</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" /> Branch: Computer Science (CSE)</li>
            </ul>
          </div>
          <div className="p-6 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white">Ineligible Candidate</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">INELIGIBLE ✗</span>
            </div>
            <ul className="text-xs text-slate-300 space-y-1.5 font-mono">
              <li className="flex items-center gap-2 text-rose-300"><span className="w-4 h-4 rounded-full bg-rose-500/30 text-rose-400 flex items-center justify-center font-bold text-[10px] flex-shrink-0">!</span> CGPA 6.40 &lt; Required 7.00</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" /> 10th &amp; 12th: 72% ≥ 60% Cutoff</li>
              <li className="flex items-center gap-2 text-rose-300"><span className="w-4 h-4 rounded-full bg-rose-500/30 text-rose-400 flex items-center justify-center font-bold text-[10px] flex-shrink-0">!</span> Active Backlogs: 1 (Max: 0)</li>
              <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" /> Branch: Information Technology</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ── Platform Features ── */}
      <section className="space-y-5">
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20 text-xs font-semibold">
            <Zap className="w-3.5 h-3.5" /> Platform Capabilities
          </div>
          <h2 className="text-xl font-extrabold text-white">Everything You Need, All in One Place</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { icon: ShieldCheck, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', title: 'Auto Eligibility Check', desc: 'Instant CGPA, backlog & branch verification before drive application.' },
            { icon: Sparkles, color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20', title: 'AI Resume Hub', desc: 'Smart resume builder with AI analysis and skill gap recommendations.' },
            { icon: Briefcase, color: 'text-indigo-400', bg: 'bg-indigo-500/10 border-indigo-500/20', title: 'Drive Management', desc: 'Post, track and manage recruitment drives with real-time applicant lists.' },
            { icon: BarChart3, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20', title: 'Placement Analytics', desc: 'Department-wise dashboards with trend analysis for TPO & faculty.' },
            { icon: Users, color: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/20', title: 'Multi-Role Access', desc: 'Students, Recruiters, Faculty & TPO each get tailored dashboards.' },
            { icon: Clock, color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/20', title: 'Real-Time Notifications', desc: 'Instant alerts for drive openings, eligibility results and status updates.' },
          ].map((f, i) => {
            const Icon = f.icon
            return (
              <div key={i} className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-all space-y-3">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${f.bg}`}>
                  <Icon className={`w-4 h-4 ${f.color}`} />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{f.title}</p>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ── Top Recruiters — Compact ── */}
      <section className="space-y-5">
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20 text-xs font-semibold">
            <Building className="w-3.5 h-3.5 shady-violet shady-icon" /> Corporate Recruitment Partners
          </div>
          <p className="text-xl font-extrabold text-white tracking-tight">
            Top Companies Recruiting from AITD Kanpur
          </p>
          <p className="text-xs text-slate-400 max-w-lg mx-auto">
            Product giants, consulting leaders, core engineering firms &amp; PSUs — hiring our graduates every year.
          </p>
          <div className="pt-1">
            <Link
              to="/recruiter/login"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-600/20 hover:bg-violet-600/30 border border-violet-500/40 text-violet-300 text-xs font-bold transition-all"
            >
              <span>Corporate Recruiter Sign In &amp; Drive Management</span>
              <ArrowRight className="w-3.5 h-3.5 shady-icon" />
            </Link>
          </div>
        </div>

      <div className="recruiter-marquee-window">
        <div className="recruiter-marquee-track">
                    {[...RECRUITERS, ...RECRUITERS].map((c, i) => (
            <div
              key={i} aria-hidden={i >= RECRUITERS.length}
              className={`rounded-xl border flex flex-col items-center text-center gap-1.5 p-2 hover:-translate-y-0.5 transition-all duration-200 group ${
                c.highlight
                  ? 'bg-amber-500/5 border-amber-500/40 hover:border-amber-400/60'
                  : 'bg-slate-900/80 border-slate-800 hover:border-indigo-500/30'
              }`}
            >
              <CompanyLogo name={c.name} size="sm" className="!w-24 !h-12 group-hover:scale-105 transition-transform" />
              <p className={`text-xs font-bold leading-tight ${c.highlight ? 'text-amber-300' : 'text-slate-300 group-hover:text-white'}`}>
                {c.short}
              </p>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full font-mono ${
                c.highlight
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'bg-slate-800 text-slate-500 border border-slate-700'
              }`}>
                {c.badge}
              </span>
            </div>
          ))}
        </div>
      </div>
            </section>

      {/* ── Institute Info Banner ── */}
      <section className="institute-light bg-gradient-to-r from-slate-900 via-indigo-950/20 to-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-white p-1 border-2 border-indigo-400/40 flex-shrink-0">
                <img src="/aitd-logo.png" alt="AITD" className="w-full h-full object-contain rounded-full" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white leading-tight">Dr. Ambedkar Institute of Technology for Divyangjan</h3>
                <p className="text-xs text-indigo-300 font-medium">Formerly AITH Kanpur — Est. 1956</p>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              A premier AKTU-affiliated government engineering institute in Kanpur, Uttar Pradesh — dedicated to empowering Divyangjan (persons with disabilities) through world-class technical education. One of the top government technical institutes in UP.
            </p>
            <a
              href="https://aitd.ac.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Visit aitd.ac.in
            </a>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {[
              { icon: MapPin, label: 'Address', val: 'G.T. Road, Lucknow–Kanpur Hwy, Kanpur – 209 201, U.P.' },
              { icon: Globe, label: 'Website', val: 'aitd.ac.in', href: 'https://aitd.ac.in' },
              { icon: Mail, label: 'Placement Cell', val: 'placement@aitd.ac.in', href: 'mailto:placement@aitd.ac.in' },
              { icon: BookOpen, label: 'Affiliation', val: 'AKTU (Dr. A.P.J. Abdul Kalam Technical University)' },
            ].map((row, i) => {
              const Icon = row.icon
              return (
                <div key={i} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-800/50 border border-slate-700/50">
                  <Icon className="w-3.5 h-3.5 text-indigo-400 mt-0.5 flex-shrink-0" />
                  <div className="text-xs">
                    <span className="text-slate-500 font-semibold">{row.label}: </span>
                    {row.href ? (
                      <a href={row.href} target="_blank" rel="noopener noreferrer" className="text-indigo-300 hover:text-indigo-200 underline">{row.val}</a>
                    ) : (
                      <span className="text-slate-300">{row.val}</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

    </div>
  )
}
