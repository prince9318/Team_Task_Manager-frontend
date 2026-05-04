import { LayoutDashboard, LogOut, FolderKanban, ShieldCheck, UserCircle2 } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const navigation = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
]

function AppShell({ title, subtitle, children }) {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen w-full max-w-[1320px] flex-col lg:flex-row">
        <aside className="border-b border-white/10 bg-slate-950/80 px-4 py-5 backdrop-blur sm:px-5 sm:py-6 lg:w-64 lg:border-b-0 lg:border-r xl:w-72">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-400/20 text-cyan-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Team Task Manager</p>
              <p className="text-xs text-slate-400">Projects, tasks, people</p>
            </div>
          </div>

          <div className="mt-8 flex items-center gap-3 rounded-3xl border border-white/10 bg-white/5 p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
              <UserCircle2 className="h-6 w-6 text-slate-200" />
            </div>
            <div>
              <p className="text-sm font-medium text-white">{user?.name}</p>
              <p className="text-xs text-slate-400">{user?.role}</p>
            </div>
          </div>

          <nav className="mt-6 flex gap-2 overflow-x-auto pb-1 lg:mt-8 lg:block lg:space-y-2 lg:overflow-visible lg:pb-0">
            {navigation.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition lg:shrink ${
                      isActive
                        ? 'bg-cyan-400 text-slate-950'
                        : 'bg-white/0 text-slate-300 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>

          <div className="mt-8 rounded-3xl border border-white/10 bg-gradient-to-br from-cyan-400/10 to-indigo-400/10 p-4 text-sm text-slate-300">
            <p className="font-semibold text-white">Role-based workflow</p>
            <p className="mt-2 text-slate-400">
              Admins manage projects and assignments. Members update the status of their work.
            </p>
          </div>

          <button
            type="button"
            onClick={logout}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-red-400/50 hover:bg-red-500/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </aside>

        <main className="min-w-0 flex-1 px-3 py-4 sm:px-4 lg:px-5 lg:py-6">
          <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-4 shadow-2xl shadow-cyan-950/10 backdrop-blur sm:p-5 lg:p-6">
            <div className="flex flex-col gap-3 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">Workspace</p>
                <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">{title}</h1>
                <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">{subtitle}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-slate-300 sm:max-w-sm">
                Signed in as{' '}
                <span className="block truncate font-semibold text-white sm:inline sm:max-w-[18rem]">
                  {user?.email}
                </span>
              </div>
            </div>

            <div className="mt-6">{children}</div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default AppShell
