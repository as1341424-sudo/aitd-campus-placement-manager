import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Building, User, Mail, ArrowRight } from 'lucide-react'
import { authAPI } from '../api'
import toast from 'react-hot-toast'

function Field({label, ...props}) {
  return <label className="block text-sm font-semibold text-slate-800">
    {label}
    <input required className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base font-normal text-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500" {...props} />
  </label>
}

export default function Register({recovery = false}) {
  const [params] = useSearchParams()
  const [role, setRole] = useState(params.get('role')?.toUpperCase() === 'COMPANY' ? 'COMPANY' : 'STUDENT')
  const location = useLocation()
  const [email, setEmail] = useState(location.state?.email || '')
  const [existing, setExisting] = useState(false)
  const [sent, setSent] = useState(false)
  const [wait, setWait] = useState(0)
  const [busy, setBusy] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const student = role === 'STUDENT'
  useEffect(() => {
    if (!wait) return
    const id = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(id)
  }, [wait])

  function reset() {
    setSent(false)
    setError('')
    setNotice('')
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const sending = !sent || event.nativeEvent.submitter?.value === 'resend'
    setError('')
    setBusy(sending ? 'send' : 'verify')
    try {
      const destination = {email: email.trim().toLowerCase()}
      if (!recovery) destination.role = role
      if (sending) {
        const {data} = await (recovery ? authAPI.requestReset : authAPI.sendOTP)(destination)
        if (form.elements.otp) form.elements.otp.value = ''
        setExisting(data.requires_password)
        setSent(true)
        setWait(60)
        setNotice(data.message)
      } else {
        const fields = Object.fromEntries(new FormData(form))
        if (fields.password !== fields.password2) {
          setError('Passwords do not match.')
          return
        }
        const {data} = await (recovery ? authAPI.resetPassword : authAPI.register)({...fields, ...destination})
        toast.success(data.message)
        const company = (recovery ? data.role : role) === 'COMPANY'
        navigate(company ? '/recruiter/login' : '/login', {replace: true, state: {email: destination.email}})
      }
    } catch (err) {
      const data = err.response?.data
      setError(data && typeof data === 'object' ? Object.entries(data).map(([k,v]) =>
        (['detail','non_field_errors','error'].includes(k) ? '' : k.replaceAll('_',' ') + ' — ') +
        (Array.isArray(v) ? v.join(' ') : v)).join(' ') : 'Could not reach the portal. Try again.')
    } finally {
      setBusy('')
    }
  }

  return <div className="mx-auto my-8 max-w-lg px-4 text-slate-900">
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
      <img src="/aitd-logo.png" alt="AITD Kanpur" className="mx-auto h-16 w-16" />
      <h1 className="mt-4 text-center text-2xl font-bold">{recovery ? 'Reset your password' : 'Create your placement account'}</h1>
      {recovery ? <p className="my-5 text-center text-sm text-slate-600">Enter your registered email to receive a reset code and choose a new password.</p> :
      <div className="my-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        {['STUDENT','COMPANY'].map(r => <button key={r} type="button" disabled={!!busy}
          aria-pressed={role === r} onClick={() => { if (role !== r) { reset(); setRole(r) } }}
          className={'flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold ' +
            (role === r ? 'bg-indigo-700 text-white shadow-sm' : 'text-slate-700 hover:bg-white')}>
          {r === 'STUDENT' ? <><User size={17}/>Student</> : <><Building size={17}/>Recruiter</>}
        </button>)}
      </div>}
      <form className="space-y-4" onSubmit={submit}>
        <Field label={recovery ? 'Registered email' : student ? 'Student email' : 'Work email'} type="email" autoComplete="email"
          value={email} readOnly={sent || !!busy} onChange={e => setEmail(e.target.value)}
          placeholder={recovery ? 'name@example.com' : student ? 'name@aitd.ac.in' : 'name@company.com'} />
        {!sent ? <p className="text-sm text-slate-600">{recovery ? 'The six-digit code expires in five minutes.' : 'Verify your email with a six-digit code, then create a password of at least 8 characters.'}</p> :
          <>
            <button type="button" disabled={!!busy} onClick={reset} className="text-sm font-semibold text-indigo-700">Change email</button>
            <p role="status" className="rounded-xl bg-indigo-50 p-3 text-sm text-indigo-950">{notice} Check your spam folder too. The latest code expires in five minutes.</p>
            <Field label="Email verification code" name="otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="6 digits" />
            {!recovery && <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="First name" name="first_name" autoComplete="given-name" maxLength={100}/>
              <Field label="Last name (optional)" required={false} name="last_name" autoComplete="family-name" maxLength={100}/>
            </div>
            {!student && <Field label="Company name" name="company_name" autoComplete="organization" maxLength={200}/>}
            <Field label="Mobile number (optional)" name="phone" type="tel" required={false} pattern="[0-9]{10}" placeholder="10 digits"/>
            {existing && <Field label="Current password" type="password" name="current_password" autoComplete="current-password" />}
            </>}
            <Field label={recovery || existing ? 'New password' : 'Create password'} type="password" name="password" minLength={8} maxLength={128} autoComplete="new-password" placeholder="At least 8 characters"/>
            <Field label="Confirm password" type="password" name="password2" autoComplete="new-password" maxLength={128}/>
          </>}
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <button type="submit" disabled={!!busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 py-3 font-semibold text-white hover:bg-indigo-800 disabled:opacity-60">
          {sent ? <ArrowRight size={18}/> : <Mail size={18}/>}
          {busy === 'send' ? 'Sending…' : busy ? 'Verifying…' : sent ? (recovery ? 'Verify & reset password' : 'Verify & finish registration') : (recovery ? 'Send reset code' : 'Send email OTP')}
        </button>
        {sent && <button type="submit" formNoValidate value="resend" disabled={!!busy || wait > 0}
          className="w-full text-sm font-semibold text-indigo-700 disabled:text-slate-600">
          {wait ? 'Resend code in ' + wait + 's' : 'Resend code'}
        </button>}
      </form>
      <p className="mt-4 text-center text-xs text-slate-600">We use Mailjet for registration and password reset emails. <a className="text-indigo-700 underline" href="/privacy-policy.html" target="_blank" rel="noopener noreferrer">Privacy policy</a></p>
      <p className="mt-6 text-center text-sm text-slate-600">{recovery ? 'Remember your password?' : 'Already registered?'} <Link className="font-semibold text-indigo-700" to={student ? '/login' : '/recruiter/login'}>Sign in</Link></p>
    </section>
  </div>
}
