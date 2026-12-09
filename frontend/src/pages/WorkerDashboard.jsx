import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { apiRequest, clearSession, getErrorMessage, getUser, presentReport } from '../api'
import '../../../admin.css'

function WorkerDashboard() {
  const user = getUser()
  const [tasks, setTasks] = useState([])
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notes, setNotes] = useState({})

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await apiRequest('/maintenance/tasks')
      setTasks(data.map((task) => ({ ...task, complaint: presentReport(task.complaint) })))
      setError('')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(load, 0)
    return () => window.clearTimeout(timer)
  }, [load])

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'worker') return <Navigate to="/login" replace />

  const updateTask = async (task, status) => {
    setBusyId(task.id)
    setError('')
    try {
      await apiRequest(`/maintenance/tasks/${task.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, note: notes[task.id]?.trim() || null })
      })
      setNotes((previous) => ({ ...previous, [task.id]: '' }))
      await load()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <main className="admin-container">
      <aside className="admin-sidebar"><h2>CivicFlow</h2><p>Maintenance</p></aside>
      <section className="admin-main">
        <div className="admin-page-header">
          <div><h1>My maintenance tasks</h1><p>Signed in as {user.full_name}</p></div>
          <button type="button" onClick={() => { clearSession(); window.location.assign('/login') }}>Log out</button>
        </div>
        {error && <p className="admin-error" role="alert">{error}</p>}
        {loading ? <p>Loading assigned tasks…</p> : tasks.length === 0 ? <p className="admin-empty">No maintenance tasks assigned to you.</p> : (
          <div className="table-wrapper"><table className="worker-task-table"><thead><tr><th>Issue</th><th>Category</th><th>Location</th><th>Task status</th><th>Action and note</th></tr></thead>
            <tbody>{tasks.map((task) => (
              <tr key={task.id}>
                <td><Link to={`/reports/${task.complaint.id}`}>{task.complaint.title}</Link></td>
                <td>{task.complaint.categoryLabel}</td><td>{task.complaint.location}</td><td>{task.status.replaceAll('_', ' ')}</td>
                <td className="worker-task-actions">
                  {task.notes && <p className="worker-admin-note"><strong>Assignment instructions:</strong> {task.notes}</p>}
                  {task.status === 'assigned' && <>
                    <textarea aria-label={`Work start note for ${task.complaint.title}`} value={notes[task.id] || ''} maxLength={500} placeholder="Optional work note" onChange={(event) => setNotes((previous) => ({ ...previous, [task.id]: event.target.value }))} />
                    <button disabled={busyId === task.id} onClick={() => updateTask(task, 'in_progress')}>Start work</button>
                  </>}
                  {task.status === 'in_progress' && <>
                    <textarea aria-label={`Completion note for ${task.complaint.title}`} value={notes[task.id] || ''} maxLength={500} placeholder="Work completed (optional note)" onChange={(event) => setNotes((previous) => ({ ...previous, [task.id]: event.target.value }))} />
                    <button disabled={busyId === task.id} onClick={() => updateTask(task, 'completed')}>Mark complete</button>
                  </>}
                  {task.status === 'completed' && <span>Completed</span>}
                </td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
      </section>
    </main>
  )
}

export default WorkerDashboard
