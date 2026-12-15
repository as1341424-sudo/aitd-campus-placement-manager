import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { studentAPI, driveAPI } from '../api'
import { Sparkles, CheckCircle2, AlertCircle, FileText, ArrowRight, TrendingUp, Cpu, Award, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'

export default function StudentResumeAI() {
  const [analyzing, setAnalyzing] = useState(false)
  const [resumeText, setResumeText] = useState('')
  const [analysisResult, setAnalysisResult] = useState(null)

  // Fetch student profile & active drives
  const { data: profile } = useQuery({
    queryKey: ['studentProfile'],
    queryFn: async () => (await studentAPI.profile()).data,
  })

  const { data: drives } = useQuery({
    queryKey: ['activeDrives'],
    queryFn: async () => (await driveAPI.list({ status: 'OPEN' })).data,
  })

  const runAnalysis = () => {
    setAnalyzing(true)
    setTimeout(() => {
      const skillsArray = profile?.skills ? profile.skills.split(',').map((s) => s.trim().toLowerCase()) : []
      const textToScan = (resumeText + ' ' + (profile?.skills || '')).toLowerCase()

      // High-demand modern industry keywords
      const highDemandSkills = [
        'python', 'react', 'sql', 'docker', 'machine learning', 'aws', 'rest api', 'git',
        'data structures', 'django', 'algorithms', 'kubernetes', 'typescript', 'ci/cd'
      ]

      const detected = highDemandSkills.filter((sk) => textToScan.includes(sk))
      const missing = highDemandSkills.filter((sk) => !detected.includes(sk)).slice(0, 4)

      // Compute dynamic ATS score
      let score = 55
      score += Math.min(detected.length * 4, 30)
      if (profile?.cgpa >= 8.0) score += 10
      if (profile?.active_backlogs === 0) score += 5
      score = Math.min(score, 96)

      // Calculate matches for drives
      const driveMatches = (drives?.results || drives || []).map((d) => {
        const required = (d.skills_required || '').toLowerCase().split(',').map((s) => s.trim()).filter(Boolean)
        const matched = required.filter((r) => textToScan.includes(r))
        const pct = required.length > 0 ? Math.round((matched.length / required.length) * 100) : 80
        return {
          id: d.id,
          title: d.job_title,
          company: d.company_name,
          package: d.package_lpa,
          matchPct: Math.min(Math.max(pct, 45), 98),
          matchedSkills: matched,
          missingSkills: required.filter((r) => !matched.includes(r)),
        }
      }).sort((a, b) => b.matchPct - a.matchPct)

      setAnalysisResult({
        atsScore: score,
        detectedSkills: detected,
        missingSkills: missing,
        suggestions: [
          'Quantify project outcomes: Replace "built web app" with "developed full-stack portal improving application processing speed by 35%".',
          'Add cloud deployment keywords: Include AWS/GCP, Docker containerization, or CI/CD pipelines in technical projects.',
          'Format experience with Google X-Y-Z formula: "Accomplished [X] as measured by [Y], by doing [Z]".',
          'Highlight core CSE fundamentals: Prominently feature Data Structures, Algorithms, DBMS, and OOP.',
        ],
        driveMatches,
      })

      setAnalyzing(false)
      toast.success('AI Resume & Career Match Analysis completed!')
    }, 1200)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/20 rounded-2xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-black text-white tracking-tight">AI Resume & Job Matcher</h1>
          </div>
          <p className="text-sm text-slate-400">
            Powered career intelligence engine tuned for Dr. Ambedkar Institute of Technology for Divyangjan graduates.
          </p>
        </div>
        <button
          onClick={runAnalysis}
          disabled={analyzing}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/30 transition-all active:scale-95 disabled:opacity-50"
        >
          {analyzing ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Analyzing Resume...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Run AI Diagnostic
            </>
          )}
        </button>
      </div>

      {/* Input or Auto-scan section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-400" />
            Resume Input / Skills Text
          </h2>
          <p className="text-xs text-slate-400">
            Paste your resume bullets or project summaries below, or let the AI scan your registered profile data automatically.
          </p>
          <textarea
            rows={7}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste your resume summary, project descriptions, or technical competencies here..."
            className="w-full bg-slate-800/60 border border-slate-700/80 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-mono"
          />

          <div className="p-3 bg-slate-800/40 rounded-xl border border-slate-800 text-xs space-y-1">
            <p className="text-slate-400">Registered Student: <span className="text-slate-200 font-semibold">{profile?.user?.full_name}</span></p>
            <p className="text-slate-400">Branch: <span className="text-indigo-400 font-semibold">{profile?.department_code}</span></p>
            <p className="text-slate-400">Profile CGPA: <span className="text-emerald-400 font-semibold">{profile?.cgpa}</span></p>
          </div>

          <button
            onClick={runAnalysis}
            disabled={analyzing}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${analyzing ? 'animate-spin' : ''}`} />
            Scan Profile & Input
          </button>
        </div>

        {/* Results display */}
        <div className="lg:col-span-2 space-y-6">
          {!analysisResult ? (
            <div className="h-full flex flex-col items-center justify-center p-12 bg-slate-900/40 border border-dashed border-slate-800 rounded-2xl text-center">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-3">
                <Cpu className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-slate-300">Ready for Career Analysis</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                Click "Run AI Diagnostic" above to compute your ATS compliance rating, identify missing keywords, and match active AITD recruitment drives.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Score & Skill Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 text-center relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-indigo-500"></div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">ATS Readiness Score</p>
                  <p className="text-4xl font-extrabold text-white mt-1">
                    {analysisResult.atsScore}
                    <span className="text-lg text-slate-500 font-normal">/100</span>
                  </p>
                  <span className="inline-block mt-2 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Strong Candidate
                  </span>
                </div>

                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Detected Strengths</p>
                  <div className="flex flex-wrap gap-1.5">
                    {analysisResult.detectedSkills.map((sk) => (
                      <span key={sk} className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 capitalize">
                        ✓ {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Recommended Keywords</p>
                  <div className="flex flex-wrap gap-1.5">
                    {analysisResult.missingSkills.map((sk) => (
                      <span key={sk} className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20 capitalize">
                        + {sk}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actionable Suggestions */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                  <Award className="w-4 h-4 text-violet-400" />
                  Targeted ATS Improvement Checklist
                </h3>
                <div className="space-y-2">
                  {analysisResult.suggestions.map((sug, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-300 bg-slate-800/40 p-2.5 rounded-xl border border-slate-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span>{sug}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Company Job Match Predictions */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-indigo-400" />
                    Live Drive Match Compatibility
                  </h3>
                  <span className="text-xs text-slate-500">Based on candidate profile vs company job requirements</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {analysisResult.driveMatches.slice(0, 4).map((m) => (
                    <div key={m.id} className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700/60 hover:border-indigo-500/40 transition-all space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-xs font-bold text-white">{m.title}</p>
                          <p className="text-[11px] text-slate-400 font-medium">{m.company}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded-lg text-xs font-extrabold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          {m.matchPct}% Match
                        </span>
                      </div>
                      <div className="w-full bg-slate-700/60 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-1.5 rounded-full"
                          style={{ width: `${m.matchPct}%` }}
                        ></div>
                      </div>
                      <p className="text-[11px] text-emerald-400 font-semibold">₹{m.package} LPA</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
