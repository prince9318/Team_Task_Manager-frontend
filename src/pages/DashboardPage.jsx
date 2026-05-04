import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  FolderKanban,
  ListTodo,
  TrendingUp,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import AppShell from '../components/AppShell'
import api, { getErrorMessage } from '../api/client'

const statConfig = [
  { key: 'projects', label: 'Projects', icon: FolderKanban },
  { key: 'tasks', label: 'Tasks', icon: ListTodo },
  { key: 'completed', label: 'Completed', icon: CheckCircle2 },
  { key: 'overdue', label: 'Overdue', icon: AlertTriangle },
]

const badgeMap = {
  Planning: 'bg-amber-500/15 text-amber-200',
  Active: 'bg-cyan-500/15 text-cyan-200',
  Completed: 'bg-emerald-500/15 text-emerald-200',
  Todo: 'bg-slate-500/20 text-slate-200',
  'In Progress': 'bg-cyan-500/15 text-cyan-200',
  Review: 'bg-violet-500/15 text-violet-200',
  Done: 'bg-emerald-500/15 text-emerald-200',
}

const formatDate = (value) =>
  value
    ? new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(
        new Date(value)
      )
    : 'No deadline'

function DashboardPage() {
  const [overview, setOverview] = useState({
    stats: { projects: 0, tasks: 0, completed: 0, inProgress: 0, overdue: 0 },
    recentTasks: [],
    projectSummaries: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadOverview = async () => {
      try {
        const response = await api.get('/dashboard/overview')
        setOverview(response.data)
        setError('')
      } catch (loadError) {
        setError(getErrorMessage(loadError))
      } finally {
        setLoading(false)
      }
    }

    loadOverview()
  }, [])

  return (
    <AppShell
      title="Team Performance"
      subtitle="Monitor project delivery, spot overdue work, and keep every teammate aligned with one responsive dashboard."
    >
      {loading ? (
        <div className="rounded-3xl border border-white/10 bg-slate-950/50 px-5 py-12 text-center text-slate-300">
          Loading dashboard data...
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-red-400/20 bg-red-500/10 px-5 py-4 text-sm text-red-100">
          {error}
        </div>
      ) : (
        <div className="space-y-8">
          <section className="rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-cyan-500/10 via-slate-900/70 to-indigo-500/10 p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Live snapshot</p>
                <h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
                  Delivery health across projects and tasks
                </h2>
                <p className="mt-3 max-w-3xl text-sm text-slate-300 sm:text-base">
                  Quickly review completion, active workload, and project momentum before standups or sprint planning.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
                <div className="rounded-2xl border border-white/15 bg-white/[0.03] px-4 py-3">
                  <p className="text-xs text-slate-400">Completion health</p>
                  <p className="mt-1 text-xl font-semibold text-white">
                    {overview.stats.tasks
                      ? Math.round((overview.stats.completed / overview.stats.tasks) * 100)
                      : 0}
                    %
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/[0.03] px-4 py-3">
                  <p className="text-xs text-slate-400">In progress</p>
                  <p className="mt-1 text-xl font-semibold text-white">{overview.stats.inProgress}</p>
                </div>
              </div>
            </div>
          </section>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statConfig.map((item) => {
              const Icon = item.icon

              return (
                <div
                  key={item.key}
                  className="rounded-[1.75rem] border border-white/10 bg-slate-950/45 p-5 shadow-lg shadow-slate-950/30"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-400">{item.label}</p>
                    <div className="rounded-2xl border border-cyan-300/20 bg-cyan-400/10 p-2 text-cyan-200">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-5 text-4xl font-semibold text-white">{overview.stats[item.key]}</p>
                  <p className="mt-2 text-sm text-slate-500">
                    {item.key === 'overdue'
                      ? 'Requires attention before deadlines slip further.'
                      : 'Updated from the latest project and task activity.'}
                  </p>
                </div>
              )
            })}
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <section className="rounded-[1.75rem] border border-white/10 bg-slate-950/45 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-white">Project progress</p>
                  <p className="text-sm text-slate-400">Completion rate, team size, and active delivery stage.</p>
                </div>
                <div className="rounded-2xl bg-white/5 px-3 py-2 text-xs text-slate-400">Live overview</div>
              </div>

              <div className="mt-5 grid gap-4">
                {overview.projectSummaries.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-white/10 px-4 py-10 text-center text-sm text-slate-400">
                    No projects yet. Add your first project from the projects page.
                  </div>
                ) : (
                  overview.projectSummaries.map((project) => (
                    <article
                      key={project._id}
                      className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-cyan-300/30 hover:bg-white/[0.05]"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-3">
                            <h3 className="text-lg font-semibold text-white">{project.name}</h3>
                            <span className={`rounded-full px-3 py-1 text-xs ${badgeMap[project.status]}`}>
                              {project.status}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-slate-400">
                            {project.taskCount} tasks · {project.memberCount} team members · due {formatDate(project.dueDate)}
                          </p>
                        </div>
                        <div className="rounded-3xl border border-white/10 bg-slate-950/60 px-4 py-3 text-center">
                          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Progress</p>
                          <p className="mt-1 text-2xl font-semibold text-white">{project.completionRate}%</p>
                        </div>
                      </div>

                      <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-indigo-400"
                          style={{ width: `${project.completionRate}%` }}
                        />
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>

            <div className="space-y-6">
              <section className="rounded-[1.75rem] border border-white/10 bg-slate-950/45 p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-violet-500/10 p-2 text-violet-200">
                    <Clock3 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-white">Recent task updates</p>
                    <p className="text-sm text-slate-400">Latest changes across your visible workstream.</p>
                  </div>
                </div>

                <div className="mt-5 space-y-3">
                  {overview.recentTasks.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-white/10 px-4 py-8 text-sm text-slate-400">
                      No task activity yet.
                    </div>
                  ) : (
                    overview.recentTasks.map((task) => (
                      <div
                        key={task._id}
                        className="rounded-3xl border border-white/10 bg-white/[0.03] px-4 py-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="font-medium text-white">{task.title}</p>
                          <span className={`rounded-full px-3 py-1 text-xs ${badgeMap[task.status]}`}>
                            {task.status}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-slate-400">
                          {task.project?.name || 'General'} · {task.assignee?.name || 'Unassigned'} · due{' '}
                          {formatDate(task.dueDate)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </section>

              <section className="rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-cyan-400/10 to-indigo-500/10 p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-cyan-400/10 p-2 text-cyan-200">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-white">Execution signals</p>
                    <p className="text-sm text-slate-400">Use these numbers to guide the next sprint conversation.</p>
                  </div>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-4">
                    <p className="text-sm text-slate-400">In progress now</p>
                    <p className="mt-3 text-3xl font-semibold text-white">{overview.stats.inProgress}</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-4">
                    <p className="text-sm text-slate-400">Completion health</p>
                    <p className="mt-3 text-3xl font-semibold text-white">
                      {overview.stats.tasks
                        ? Math.round((overview.stats.completed / overview.stats.tasks) * 100)
                        : 0}
                      %
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  )
}

export default DashboardPage
