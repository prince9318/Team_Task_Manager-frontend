import { CheckCircle2, ShieldCheck, Workflow } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const initialForm = {
  name: '',
  email: '',
  password: '',
  role: 'Admin',
}

const highlights = [
  'Track project health, overdue work, and team momentum in one place.',
  'Control access with clear Admin and Member responsibilities.',
  'Manage assignments across responsive dashboard and project views.',
]

function AuthPage() {
  const { login, signup } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [formData, setFormData] = useState(initialForm)
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)

    const payload =
      mode === 'signup'
        ? formData
        : { email: formData.email.trim(), password: formData.password }

    const result =
      mode === 'signup'
        ? await signup({
            name: formData.name.trim(),
            email: formData.email.trim(),
            password: formData.password,
            role: formData.role,
          })
        : await login(payload)

    setSubmitting(false)

    if (!result.ok) {
      toast.error(result.message)
      return
    }

    toast.success(mode === 'signup' ? 'Account created successfully.' : 'Welcome back.')
    navigate('/dashboard', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-7xl overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 shadow-2xl shadow-cyan-950/20 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="relative overflow-hidden border-b border-white/10 p-6 sm:p-8 lg:border-b-0 lg:border-r lg:p-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.22),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(129,140,248,0.22),_transparent_28%)]" />
          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-200">
              <ShieldCheck className="h-4 w-4" />
              Full-stack productivity workspace
            </div>

            <h1 className="mt-8 max-w-xl text-4xl font-semibold leading-tight text-white sm:text-5xl">
              Build faster teams with clear ownership, live status, and project visibility.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              Team Task Manager gives admins full control over projects and assignments while members
              focus on updating real progress from any device.
            </p>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
                <p className="text-sm text-slate-400">Projects</p>
                <p className="mt-3 text-3xl font-semibold text-white">12+</p>
                <p className="mt-2 text-sm text-slate-400">Track roadmaps with shared deadlines.</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
                <p className="text-sm text-slate-400">Task flow</p>
                <p className="mt-3 text-3xl font-semibold text-white">4</p>
                <p className="mt-2 text-sm text-slate-400">Todo, In Progress, Review, Done.</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
                <p className="text-sm text-slate-400">Access</p>
                <p className="mt-3 text-3xl font-semibold text-white">RBAC</p>
                <p className="mt-2 text-sm text-slate-400">Admin and Member permissions built in.</p>
              </div>
            </div>

            <div className="mt-10 rounded-[2rem] border border-white/10 bg-black/20 p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-cyan-400/10 p-3 text-cyan-200">
                  <Workflow className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-white">What this app covers</p>
                  <p className="text-sm text-slate-400">Authentication, projects, teams, tasks, dashboard.</p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {highlights.map((item) => (
                  <div key={item} className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" />
                    <p className="text-sm leading-6 text-slate-300">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="flex items-center p-6 sm:p-8 lg:p-10">
          <div className="w-full">
            <div className="inline-flex rounded-full border border-white/10 bg-slate-950/60 p-1 text-sm">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`rounded-full px-4 py-2 transition ${
                  mode === 'login' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`rounded-full px-4 py-2 transition ${
                  mode === 'signup' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300'
                }`}
              >
                Signup
              </button>
            </div>

            <div className="mt-8">
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
                {mode === 'signup' ? 'Create workspace access' : 'Welcome back'}
              </p>
              <h2 className="mt-3 text-3xl font-semibold text-white">
                {mode === 'signup' ? 'Start with your team role' : 'Log in to your workspace'}
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-400">
                {mode === 'signup'
                  ? 'Create an Admin or Member account to begin managing projects and progress.'
                  : 'Use your credentials to open the dashboard, review tasks, and update progress.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              {mode === 'signup' && (
                <label className="block">
                  <span className="mb-2 block text-sm text-slate-300">Full name</span>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                    placeholder="Aman Sharma"
                    required
                  />
                </label>
              )}

              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">Email address</span>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                  placeholder="team@example.com"
                  required
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">Password</span>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                  placeholder="Enter at least 6 characters"
                  required
                />
              </label>

              {mode === 'signup' && (
                <label className="block">
                  <span className="mb-2 block text-sm text-slate-300">Role</span>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                  >
                    <option value="Admin">Admin</option>
                    <option value="Member">Member</option>
                  </select>
                </label>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting ? 'Please wait...' : mode === 'signup' ? 'Create account' : 'Login'}
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  )
}

export default AuthPage
