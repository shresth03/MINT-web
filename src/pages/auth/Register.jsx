// Create account, in two steps like the app.
// Step 1: account type, username, email and password, then Continue.
// Step 2 slides up inside the card with the details for that account type
// (same fields and checks as the app's sign-up sheet). The answers go with the
// sign-up in the auth metadata, under the same keys the app uses.
import { useMemo, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '../../hooks/core/useAuth'
import { MintLogo } from '../home/homeParts'
import { COUNTRIES, flagOf } from '../../lib/countries'
import '../home/home.css'
import './register.css'

const ACCOUNT_TYPES = [
  { id: 'public', label: 'Individual', desc: 'Share, follow and join the conversation' },
  { id: 'reporter', label: 'Organization', desc: 'Newsrooms and groups, verified by our team' },
]

const ORG_TYPES = ['News outlet', 'NGO', 'Research', 'Government', 'Other']

const USERNAME = /^[a-zA-Z0-9_]{3,20}$/
const BY_NAME = [...COUNTRIES].sort((a, b) => a.name.localeCompare(b.name))

const today = () => new Date().toISOString().slice(0, 10)

function Field({ label, error, className = '', children }) {
  return (
    <>
      <label className={`mh-fld ${className}`}>
        {children}
        <span>{label}</span>
      </label>
      {error && <p className="mr-err">{error}</p>}
    </>
  )
}

function CountrySelect({ label, value, onChange, error }) {
  return (
    <Field label={label} error={error} className="sel">
      <select value={value} onChange={e => onChange(e.target.value)}>
        <option value="" disabled hidden />
        {BY_NAME.map(c => <option key={c.code} value={c.code}>{`${flagOf(c.code)}  ${c.name}`}</option>)}
      </select>
    </Field>
  )
}

function DetailsStep({ isOrg, loading, onSubmit }) {
  const [v, setV] = useState({ dial: 'IN' })
  const [errors, setErrors] = useState({})
  const set = k => e => setV(s => ({ ...s, [k]: typeof e === 'string' ? e : e.target.value }))
  const dialCountry = useMemo(() => COUNTRIES.find(c => c.code === v.dial), [v.dial])
  const t = k => (v[k] || '').trim()
  const digits = (v.phone || '').replace(/\D/g, '')
  const phoneOk = () => digits.length >= 6 && digits.length <= 15
  const phone = `+${dialCountry?.dial ?? ''}${digits}`

  const validate = () => {
    const e = {}
    if (isOrg) {
      if (!t('org_name')) e.org_name = 'Enter the organization’s name'
      if (!v.org_type) e.org_type = 'Choose a type'
      if (!(t('website').includes('.') && !t('website').includes(' '))) e.website = 'Enter the website, e.g. example.org'
      if (!v.country) e.country = 'Choose a country'
      if (!t('contact_name')) e.contact_name = 'Enter your name'
      if (!t('contact_role')) e.contact_role = 'Enter your role'
      if (!phoneOk()) e.phone = 'Enter a valid phone number'
    } else {
      if (!t('full_name')) e.full_name = 'Enter your full name'
      if (!phoneOk()) e.phone = 'Enter a valid phone number'
      if (!v.country) e.country = 'Choose a country'
      if (!v.birth_date) e.birth_date = 'Choose your date of birth'
    }
    return e
  }

  const submit = (ev) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return
    const details = isOrg
      ? { org_name: v.org_name, org_type: v.org_type, website: v.website, country: v.country, contact_name: v.contact_name, contact_role: v.contact_role, phone }
      : { full_name: v.full_name, phone, country: v.country, birth_date: v.birth_date }
    onSubmit(details)
  }

  // Country code + phone number: an individual's own, or the organization contact's.
  const phoneRow = (
    <>
      <div className="mr-row">
        <label className="mh-fld sel">
          <select value={v.dial} onChange={set('dial')} aria-label={`Country code, ${dialCountry?.name} +${dialCountry?.dial}`}>
            {BY_NAME.map(c => <option key={c.code} value={c.code}>{`${flagOf(c.code)} +${c.dial}`}</option>)}
          </select>
          <span>Code</span>
        </label>
        <label className="mh-fld">
          <input type="tel" placeholder=" " value={v.phone || ''} onChange={set('phone')} autoComplete="tel-national" />
          <span>Phone number</span>
        </label>
      </div>
      {errors.phone && <p className="mr-err">{errors.phone}</p>}
    </>
  )

  return (
    <form className="mh-form" onSubmit={submit} noValidate>
      {isOrg ? (
        <>
          <Field label="Organization name" error={errors.org_name}><input placeholder=" " value={v.org_name || ''} onChange={set('org_name')} autoComplete="organization" /></Field>
          <Field label="Organization type" error={errors.org_type} className="sel">
            <select value={v.org_type || ''} onChange={set('org_type')}>
              <option value="" disabled hidden />
              {ORG_TYPES.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </Field>
          <Field label="Website" error={errors.website}><input type="url" placeholder=" " value={v.website || ''} onChange={set('website')} autoComplete="url" /></Field>
          <CountrySelect label="Country / region" value={v.country || ''} onChange={set('country')} error={errors.country} />
          <Field label="Your name" error={errors.contact_name}><input placeholder=" " value={v.contact_name || ''} onChange={set('contact_name')} autoComplete="name" /></Field>
          <Field label="Your role (e.g. Editor)" error={errors.contact_role}><input placeholder=" " value={v.contact_role || ''} onChange={set('contact_role')} autoComplete="organization-title" /></Field>
          {phoneRow}
          <button type="submit" className="mh-btn red" disabled={loading}>{loading ? 'Sending…' : 'Request organization access'}</button>
          <p className="mr-note">You can use MINT as an individual while we review it.</p>
        </>
      ) : (
        <>
          <Field label="Full name" error={errors.full_name}><input placeholder=" " value={v.full_name || ''} onChange={set('full_name')} autoComplete="name" /></Field>
          {phoneRow}
          <CountrySelect label="Country / region" value={v.country || ''} onChange={set('country')} error={errors.country} />
          <Field label="Date of birth" error={errors.birth_date} className="date">
            <input type="date" max={today()} min="1900-01-01" value={v.birth_date || ''} onChange={set('birth_date')} autoComplete="bday" />
          </Field>
          <button type="submit" className="mh-btn red" disabled={loading}>{loading ? 'Creating account…' : 'Join as individual'}</button>
        </>
      )}
    </form>
  )
}

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [accountType, setAccountType] = useState('public')
  const [show, setShow] = useState(false)
  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const isOrg = accountType === 'reporter'

  const next = (e) => {
    e?.preventDefault()
    if (!email || !password || !username) { setError('Please fill in all fields'); return }
    if (!USERNAME.test(username.trim())) { setError('Username: 3–20 letters, numbers or _'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    setError('')
    setStep(2)
  }

  const create = async (details) => {
    setLoading(true)
    setError('')
    const { error: err, needsEmailConfirmation } = await signUp(email, password, username, accountType, details)
    if (err) { setError(err.message); setLoading(false); setStep(1) }
    else if (needsEmailConfirmation) navigate(`/verify-email?email=${encodeURIComponent(email)}`)
    else navigate('/feed')
  }

  return (
    <div className="mh mr-page">
      <div className={`mh-card mr-card${step === 2 ? ' s2' : ''}`}>
        <div className="mr-step1" aria-hidden={step === 2}>
          <MintLogo pulse />
          <h1 className="mr-title">Create your account</h1>
          <div className="mr-roles" role="radiogroup" aria-label="Account type">
            {ACCOUNT_TYPES.map(a => (
              <button
                key={a.id}
                type="button"
                role="radio"
                aria-checked={accountType === a.id}
                className={`mr-role${accountType === a.id ? ' on' : ''}`}
                onClick={() => setAccountType(a.id)}
                tabIndex={step === 2 ? -1 : 0}
              >
                <b>{a.label}</b><span>{a.desc}</span>
              </button>
            ))}
          </div>
          <form className="mh-form" onSubmit={next} noValidate>
            <label className="mh-fld">
              <input placeholder=" " value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" tabIndex={step === 2 ? -1 : 0} />
              <span>Username</span>
            </label>
            <label className="mh-fld">
              <input type="email" placeholder=" " value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" tabIndex={step === 2 ? -1 : 0} />
              <span>{isOrg ? 'Work email' : 'Email'}</span>
            </label>
            <label className="mh-fld pw">
              <input type={show ? 'text' : 'password'} placeholder=" " value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" tabIndex={step === 2 ? -1 : 0} />
              <span>Password (min 6 characters)</span>
              <button type="button" className="mh-show" onClick={() => setShow(s => !s)} aria-label={show ? 'Hide password' : 'Show password'} tabIndex={step === 2 ? -1 : 0}>
                {show ? 'Hide' : 'Show'}
              </button>
            </label>
            {error && <p className="mh-error" role="alert">{error}</p>}
            <button type="submit" className="mh-btn red" tabIndex={step === 2 ? -1 : 0}>Continue</button>
          </form>
          <div className="mr-foot">Already have an account? <Link to="/login" tabIndex={step === 2 ? -1 : 0}>Sign in</Link></div>
        </div>

        <section className="mr-step2" aria-hidden={step !== 2} aria-label={isOrg ? 'About your organization' : 'About you'}>
          {step === 2 && (
            <>
              <div className="mr-grab" aria-hidden="true" />
              <button type="button" className="mr-back" onClick={() => setStep(1)}><ArrowLeft size={16} />Back</button>
              <h2>{isOrg ? 'About your organization' : 'About you'}</h2>
              <p className="mr-sub">{isOrg ? 'Our team uses this to verify your organization.' : 'Only your name is shown on your profile.'}</p>
              <DetailsStep isOrg={isOrg} loading={loading} onSubmit={create} />
            </>
          )}
        </section>
      </div>
    </div>
  )
}
