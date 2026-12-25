import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router'
import { api } from '../api.js'
import { Field, PhoneField, Problem, Title, useAction } from '../components/ui.jsx'
import { useStore } from '../store.jsx'

export function Login() {
  const { user, signIn } = useStore()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const { busy, error, run } = useAction()
  const from = location.state?.from
  if (user) return <Navigate to={from || (user.role === 'ADMIN' ? '/admin' : '/account')} replace />
  const send = (e) => {
    e.preventDefault()
    run(async () => signIn(await api.post('/auth/login', form)))
  }
  return (
    <div className="wrap auth">
      <Title>Sign in</Title>
      <form className="form" onSubmit={send}>
        <Field label="Email" type="email" autoComplete="email" required maxLength={160} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Field label="Password" type="password" autoComplete="current-password" required maxLength={100} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <Problem>{error}</Problem>
        <button className="btn full" disabled={busy}>Sign in</button>
      </form>
      <p><Link to="/forgot-password">Forgot your password?</Link></p>
      <p>New here? <Link to="/register" state={location.state}>Create an account</Link></p>
    </div>
  )
}

export function Register() {
  const { user, signIn } = useStore()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const { busy, error, run } = useAction()
  if (user) return <Navigate to={location.state?.from || '/account'} replace />
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const send = (e) => {
    e.preventDefault()
    run(async () => signIn(await api.post('/auth/register', form)))
  }
  return (
    <div className="wrap auth">
      <Title>Create an account</Title>
      <form className="form" onSubmit={send}>
        <Field label="Full name" autoComplete="name" required maxLength={100} value={form.name} onChange={set('name')} />
        <Field label="Email" type="email" autoComplete="email" required maxLength={160} value={form.email} onChange={set('email')} />
        <PhoneField value={form.phone} onChange={(phone) => setForm({ ...form, phone })} />
        <Field label="Password" hint="8 characters or more" type="password" autoComplete="new-password" required minLength={8} maxLength={100} value={form.password} onChange={set('password')} />
        <Problem>{error}</Problem>
        <button className="btn full" disabled={busy}>Create account</button>
      </form>
      <p>Already have an account? <Link to="/login" state={location.state}>Sign in</Link></p>
    </div>
  )
}

export function ForgotPassword() {
  return (
    <div className="wrap auth">
      <Title>Forgot your password?</Title>
      <p>Send us a message with the email on your account. After checking it is you, our team will share a private link to set a new password. The link works once, for 24 hours.</p>
      <Link className="btn" to="/contact" state={{ subject: 'Password reset' }}>Contact support</Link>
    </div>
  )
}

export function ResetPassword() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { notify } = useStore()
  const [password, setPassword] = useState('')
  const { busy, error, run } = useAction()
  const send = (e) => {
    e.preventDefault()
    run(async () => {
      await api.post('/auth/reset', { token: params.get('token') || '', password })
      notify('Password changed. Sign in with the new one.')
      navigate('/login', { replace: true })
    })
  }
  return (
    <div className="wrap auth">
      <Title>Set a new password</Title>
      <form className="form" onSubmit={send}>
        <Field label="New password" hint="8 characters or more" type="password" autoComplete="new-password" required minLength={8} maxLength={100} value={password} onChange={(e) => setPassword(e.target.value)} />
        <Problem>{error}</Problem>
        <button className="btn full" disabled={busy}>Change password</button>
      </form>
    </div>
  )
}
