import { CalendarDays, Plus, Save, Trash2, Users } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import api, { getErrorMessage } from '../api/client'
import AppShell from '../components/AppShell'
import { useAuth } from '../context/AuthContext'

const projectTemplate = {
  name: '',
  description: '',
  status: 'Planning',
  dueDate: '',
  memberIds: [],
}

const taskTemplate = {
  title: '',
  description: '',
  status: 'Todo',
  priority: 'Medium',
  dueDate: '',
  assigneeId: '',
}

const taskStatuses = ['Todo', 'In Progress', 'Review', 'Done']
const projectStatuses = ['Planning', 'Active', 'Completed']
const priorities = ['Low', 'Medium', 'High']

const badgeMap = {
  Planning: 'bg-amber-500/15 text-amber-200',
  Active: 'bg-cyan-500/15 text-cyan-200',
  Completed: 'bg-emerald-500/15 text-emerald-200',
  Todo: 'bg-slate-500/20 text-slate-200',
  'In Progress': 'bg-cyan-500/15 text-cyan-200',
  Review: 'bg-violet-500/15 text-violet-200',
  Done: 'bg-emerald-500/15 text-emerald-200',
  Low: 'bg-slate-500/20 text-slate-200',
  Medium: 'bg-amber-500/15 text-amber-200',
  High: 'bg-rose-500/15 text-rose-200',
}

const formatDate = (value) =>
  value
    ? new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(
        new Date(value)
      )
    : 'No deadline'

const toInputDate = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '')

function ProjectsPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'Admin'
  const [projects, setProjects] = useState([])
  const [users, setUsers] = useState([])
  const [tasks, setTasks] = useState([])
  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [editingProjectId, setEditingProjectId] = useState('')
  const [projectForm, setProjectForm] = useState(projectTemplate)
  const [taskForm, setTaskForm] = useState(taskTemplate)
  const [loading, setLoading] = useState(true)
  const [taskLoading, setTaskLoading] = useState(false)

  const selectedProject = useMemo(
    () => projects.find((project) => project._id === selectedProjectId) || null,
    [projects, selectedProjectId]
  )

  const loadProjects = useCallback(async () => {
    try {
      const requests = [api.get('/projects')]
      if (isAdmin) {
        requests.push(api.get('/users'))
      }

      const [projectsResponse, usersResponse] = await Promise.all(requests)
      const projectList = projectsResponse.data

      setProjects(projectList)
      setUsers(usersResponse?.data || [])
      setSelectedProjectId((current) =>
        projectList.some((project) => project._id === current) ? current : projectList[0]?._id || ''
      )
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }, [isAdmin])

  const loadTasks = useCallback(async () => {
    if (!selectedProjectId) {
      setTasks([])
      return
    }

    try {
      setTaskLoading(true)
      const response = await api.get(`/tasks?projectId=${selectedProjectId}`)
      setTasks(response.data)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setTaskLoading(false)
    }
  }, [selectedProjectId])

  useEffect(() => {
    queueMicrotask(() => {
      loadProjects()
    })
  }, [loadProjects])

  useEffect(() => {
    queueMicrotask(() => {
      loadTasks()
    })
  }, [loadTasks])

  const handleProjectInput = (event) => {
    const { name, value } = event.target
    setProjectForm((current) => ({ ...current, [name]: value }))
  }

  const handleMemberToggle = (memberId) => {
    setProjectForm((current) => ({
      ...current,
      memberIds: current.memberIds.includes(memberId)
        ? current.memberIds.filter((id) => id !== memberId)
        : [...current.memberIds, memberId],
    }))
  }

  const resetProjectForm = () => {
    setEditingProjectId('')
    setProjectForm(projectTemplate)
  }

  const startEditingProject = () => {
    if (!selectedProject) {
      return
    }

    setEditingProjectId(selectedProject._id)
    setProjectForm({
      name: selectedProject.name,
      description: selectedProject.description || '',
      status: selectedProject.status,
      dueDate: toInputDate(selectedProject.dueDate),
      memberIds: selectedProject.members.map((member) => member._id),
    })
  }

  const handleProjectSubmit = async (event) => {
    event.preventDefault()

    try {
      const payload = {
        ...projectForm,
        dueDate: projectForm.dueDate || null,
      }

      if (editingProjectId) {
        await api.put(`/projects/${editingProjectId}`, payload)
        toast.success('Project updated successfully.')
      } else {
        await api.post('/projects', payload)
        toast.success('Project created successfully.')
      }

      resetProjectForm()
      await loadProjects()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const handleDeleteProject = async () => {
    if (!selectedProject) {
      return
    }

    try {
      await api.delete(`/projects/${selectedProject._id}`)
      toast.success('Project deleted successfully.')
      setTasks([])
      resetProjectForm()
      await loadProjects()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const handleTaskInput = (event) => {
    const { name, value } = event.target
    setTaskForm((current) => ({ ...current, [name]: value }))
  }

  const handleTaskSubmit = async (event) => {
    event.preventDefault()

    try {
      await api.post('/tasks', {
        ...taskForm,
        projectId: selectedProjectId,
        dueDate: taskForm.dueDate || null,
      })

      toast.success('Task created successfully.')
      setTaskForm((current) => ({
        ...taskTemplate,
        assigneeId: current.assigneeId || selectedProject?.members?.[0]?._id || '',
      }))
      await loadTasks()
      await loadProjects()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const updateTaskStatus = async (taskId, status) => {
    try {
      const response = await api.patch(`/tasks/${taskId}/status`, { status })
      setTasks((current) => current.map((task) => (task._id === taskId ? response.data : task)))
      toast.success('Task status updated.')
      await loadProjects()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const deleteTask = async (taskId) => {
    try {
      await api.delete(`/tasks/${taskId}`)
      setTasks((current) => current.filter((task) => task._id !== taskId))
      toast.success('Task deleted successfully.')
      await loadProjects()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <AppShell
      title="Projects & Tasks"
      subtitle="Create projects, manage team membership, assign work, and update task progress through a mobile-friendly workspace."
    >
      {loading ? (
        <div className="rounded-3xl border border-white/10 bg-slate-950/50 px-5 py-12 text-center text-slate-300">
          Loading projects...
        </div>
      ) : (
        <div className="space-y-6">
          <section className="rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-cyan-500/10 via-slate-900/70 to-violet-500/10 p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-cyan-300">Workspace control</p>
                <h2 className="mt-2 text-lg font-semibold text-white sm:text-xl">
                  Manage delivery from project setup to final task completion
                </h2>
                <p className="mt-3 max-w-3xl text-sm text-slate-300 sm:text-base">
                  Select a project, track status lane by lane, and assign responsibility with role-aware actions.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
                <div className="rounded-2xl border border-white/15 bg-white/[0.03] px-4 py-3">
                  <p className="text-xs text-slate-400">Projects</p>
                  <p className="mt-1 text-xl font-semibold text-white">{projects.length}</p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/[0.03] px-4 py-3">
                  <p className="text-xs text-slate-400">Tasks</p>
                  <p className="mt-1 text-xl font-semibold text-white">{tasks.length}</p>
                </div>
              </div>
            </div>
          </section>

          <div className="grid gap-6 2xl:grid-cols-[0.95fr_1.05fr]">
            <section className="min-w-0 space-y-6">
            {isAdmin && (
              <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/45 p-5 shadow-lg shadow-slate-950/30 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold text-white">
                      {editingProjectId ? 'Edit project' : 'Create project'}
                    </p>
                    <p className="text-sm text-slate-400">
                      Set deadlines, assign members, and control project status.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={resetProjectForm}
                    className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
                  >
                    New project
                  </button>
                </div>

                <form onSubmit={handleProjectSubmit} className="mt-5 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-2 block text-sm text-slate-300">Project name</span>
                      <input
                        type="text"
                        name="name"
                        value={projectForm.name}
                        onChange={handleProjectInput}
                        className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                        placeholder="Website redesign"
                        required
                      />
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm text-slate-300">Status</span>
                      <select
                        name="status"
                        value={projectForm.status}
                        onChange={handleProjectInput}
                        className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                      >
                        {projectStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="block">
                    <span className="mb-2 block text-sm text-slate-300">Description</span>
                    <textarea
                      name="description"
                      value={projectForm.description}
                      onChange={handleProjectInput}
                      rows="4"
                      className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                      placeholder="Outline deliverables, milestones, and notes."
                    />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm text-slate-300">Due date</span>
                    <input
                      type="date"
                      name="dueDate"
                      value={projectForm.dueDate}
                      onChange={handleProjectInput}
                      className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                    />
                  </label>

                  <div>
                    <p className="mb-2 text-sm text-slate-300">Team members</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {users.map((member) => (
                        <label
                          key={member._id}
                          className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-300"
                        >
                          <input
                            type="checkbox"
                            checked={projectForm.memberIds.includes(member._id)}
                            onChange={() => handleMemberToggle(member._id)}
                            className="h-4 w-4 rounded border-white/20 bg-slate-950"
                          />
                          <span>
                            {member.name} <span className="text-slate-500">({member.role})</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
                  >
                    <Save className="h-4 w-4" />
                    {editingProjectId ? 'Save changes' : 'Create project'}
                  </button>
                </form>
              </div>
            )}

            <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/45 p-5 shadow-lg shadow-slate-950/30 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-white">Project list</p>
                  <p className="text-sm text-slate-400">Select a project to inspect members and task board.</p>
                </div>
                <div className="rounded-2xl bg-white/5 px-3 py-2 text-xs text-slate-400">
                  {projects.length} total
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {projects.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-white/10 px-4 py-10 text-center text-sm text-slate-400">
                    No projects available yet.
                  </div>
                ) : (
                  projects.map((project) => (
                    <button
                      key={project._id}
                      type="button"
                      onClick={() => setSelectedProjectId(project._id)}
                      className={`w-full rounded-3xl border p-4 text-left transition ${
                        selectedProjectId === project._id
                          ? 'border-cyan-300/50 bg-cyan-400/10 shadow-[0_0_0_1px_rgba(56,189,248,0.2)]'
                          : 'border-white/10 bg-white/[0.03] hover:border-cyan-300/25 hover:bg-white/[0.05]'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-3">
                            <p className="font-semibold text-white">{project.name}</p>
                            <span className={`rounded-full px-3 py-1 text-xs ${badgeMap[project.status]}`}>
                              {project.status}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-slate-400">{project.description || 'No description added.'}</p>
                        </div>
                        <div className="text-right text-xs text-slate-400">
                          <p>{project.metrics.total} tasks</p>
                          <p>{project.metrics.completed} completed</p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5" />
                          {formatDate(project.dueDate)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {project.members.length} members
                        </span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          </section>

            <section className="min-w-0 space-y-6">
            <div className="min-w-0 rounded-[1.75rem] border border-white/10 bg-slate-950/45 p-5 shadow-lg shadow-slate-950/30 sm:p-6">
              {selectedProject ? (
                <>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h2 className="text-2xl font-semibold text-white">{selectedProject.name}</h2>
                        <span className={`rounded-full px-3 py-1 text-xs ${badgeMap[selectedProject.status]}`}>
                          {selectedProject.status}
                        </span>
                      </div>
                      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                        {selectedProject.description || 'No project description added yet.'}
                      </p>
                    </div>

                    {isAdmin && (
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={startEditingProject}
                          className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
                        >
                          Edit project
                        </button>
                        <button
                          type="button"
                          onClick={handleDeleteProject}
                          className="inline-flex items-center gap-2 rounded-2xl border border-red-400/30 px-4 py-2 text-sm text-red-100 transition hover:bg-red-500/10"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 grid gap-4 lg:grid-cols-3">
                    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-4">
                      <p className="text-sm text-slate-400">Deadline</p>
                      <p className="mt-3 text-lg font-semibold text-white">{formatDate(selectedProject.dueDate)}</p>
                    </div>
                    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-4">
                      <p className="text-sm text-slate-400">Total tasks</p>
                      <p className="mt-3 text-lg font-semibold text-white">{selectedProject.metrics.total}</p>
                    </div>
                    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-4">
                      <p className="text-sm text-slate-400">Overdue tasks</p>
                      <p className="mt-3 text-lg font-semibold text-white">{selectedProject.metrics.overdue}</p>
                    </div>
                  </div>

                  <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.03] p-4">
                    <p className="text-sm font-semibold text-white">Team members</p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      {selectedProject.members.map((member) => (
                        <div
                          key={member._id}
                          className="rounded-full border border-white/10 bg-slate-950/60 px-4 py-2 text-sm text-slate-300"
                        >
                          {member.name} <span className="text-slate-500">({member.role})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="rounded-3xl border border-dashed border-white/10 px-4 py-12 text-center text-sm text-slate-400">
                  Select a project to view full details.
                </div>
              )}
            </div>

            {isAdmin && selectedProject && (
              <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/45 p-5 shadow-lg shadow-slate-950/30 sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-cyan-400/10 p-2 text-cyan-200">
                    <Plus className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-white">Create task</p>
                    <p className="text-sm text-slate-400">Assign work to a project member with status and priority.</p>
                  </div>
                </div>

                <form onSubmit={handleTaskSubmit} className="mt-5 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-2 block text-sm text-slate-300">Task title</span>
                      <input
                        type="text"
                        name="title"
                        value={taskForm.title}
                        onChange={handleTaskInput}
                        className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                        placeholder="Prepare launch checklist"
                        required
                      />
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm text-slate-300">Assignee</span>
                      <select
                        name="assigneeId"
                        value={
                          selectedProject.members.some((member) => member._id === taskForm.assigneeId)
                            ? taskForm.assigneeId
                            : ''
                        }
                        onChange={handleTaskInput}
                        className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                        required
                      >
                        <option value="" disabled>
                          Select member
                        </option>
                        {selectedProject.members.map((member) => (
                          <option key={member._id} value={member._id}>
                            {member.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="block">
                    <span className="mb-2 block text-sm text-slate-300">Description</span>
                    <textarea
                      name="description"
                      value={taskForm.description}
                      onChange={handleTaskInput}
                      rows="3"
                      className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                      placeholder="Describe the scope, acceptance criteria, or context."
                    />
                  </label>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <label className="block">
                      <span className="mb-2 block text-sm text-slate-300">Status</span>
                      <select
                        name="status"
                        value={taskForm.status}
                        onChange={handleTaskInput}
                        className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                      >
                        {taskStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm text-slate-300">Priority</span>
                      <select
                        name="priority"
                        value={taskForm.priority}
                        onChange={handleTaskInput}
                        className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                      >
                        {priorities.map((priority) => (
                          <option key={priority} value={priority}>
                            {priority}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm text-slate-300">Due date</span>
                      <input
                        type="date"
                        name="dueDate"
                        value={taskForm.dueDate}
                        onChange={handleTaskInput}
                        className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition focus:border-cyan-300"
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
                  >
                    <Plus className="h-4 w-4" />
                    Add task
                  </button>
                </form>
              </div>
            )}

            <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/45 p-5 shadow-lg shadow-slate-950/30 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-white">Task board</p>
                  <p className="text-sm text-slate-400">
                    {isAdmin
                      ? 'Move work forward, review assignments, and remove completed items.'
                      : 'Update the status of tasks assigned to you from any screen size.'}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/5 px-3 py-2 text-xs text-slate-400">
                  {taskLoading ? 'Refreshing...' : `${tasks.length} tasks`}
                </div>
              </div>

              <div className="mt-6 flex max-w-full gap-4 overflow-x-auto pb-2 2xl:grid 2xl:grid-cols-4 2xl:items-start 2xl:overflow-visible 2xl:pb-0">
                {taskStatuses.map((status) => {
                  const statusTasks = tasks.filter((task) => task.status === status)

                  return (
                    <div
                      key={status}
                      className="w-[20rem] shrink-0 rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900/80 to-slate-950/80 p-4 2xl:w-auto 2xl:shrink"
                    >
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <span className={`rounded-full px-3 py-1 text-xs ${badgeMap[status]}`}>{status}</span>
                        <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-slate-400">
                          {statusTasks.length}
                        </span>
                      </div>

                      <div className="mt-4 space-y-3">
                        {statusTasks.length === 0 ? (
                          <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-3 py-8 text-center text-sm text-slate-500">
                            No tasks
                          </div>
                        ) : (
                          statusTasks.map((task) => {
                            const canUpdate =
                              isAdmin || task.assignee?._id === user?._id

                            return (
                              <article
                                key={task._id}
                                className="rounded-2xl border border-white/10 bg-slate-950/60 p-5 shadow-md shadow-black/20"
                              >
                                <div className="mb-4 flex items-start justify-between gap-3">
                                  <h3 className="text-base font-semibold leading-6 text-white">
                                    {task.title}
                                  </h3>
                                  {isAdmin && (
                                    <button
                                      type="button"
                                      onClick={() => deleteTask(task._id)}
                                      className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-red-500/10 hover:text-red-100"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  )}
                                </div>

                                {task.description && (
                                  <p className="mb-4 text-sm text-slate-400">
                                    {task.description}
                                  </p>
                                )}

                                <div className="mb-4 flex flex-wrap gap-2">
                                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${badgeMap[task.priority]}`}>
                                    {task.priority}
                                  </span>
                                  <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">
                                    {task.assignee?.name || 'Unassigned'}
                                  </span>
                                </div>

                                <p className="mb-4 text-xs text-slate-500">Due {formatDate(task.dueDate)}</p>

                                <div>
                                  <select
                                    value={task.status}
                                    disabled={!canUpdate}
                                    onChange={(event) => updateTaskStatus(task._id, event.target.value)}
                                    className="w-full rounded-lg border border-white/10 bg-slate-900/50 px-3 py-2.5 text-sm font-medium text-white transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50 appearance-none cursor-pointer"
                                  >
                                    {taskStatuses.map((option) => (
                                      <option key={option} value={option}>
                                        {option}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </article>
                            )
                          })
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
          </div>
        </div>
      )}
    </AppShell>
  )
}

export default ProjectsPage
