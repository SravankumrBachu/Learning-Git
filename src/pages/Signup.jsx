import React, { useEffect, useState } from 'react'
import axios from 'axios'

const API = 'http://localhost:4000/users'

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '', title: '', summary: '', skills: '' })
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState(null)

  useEffect(() => {
    fetchUsers()
  }, [])

  function loadLocalUsers() {
    try {
      return JSON.parse(localStorage.getItem('localUsers') || '[]')
    } catch (e) {
      return []
    }
  }

  async function fetchUsers() {
    setLoading(true)
    try {
      const res = await axios.get(API)
  const local = loadLocalUsers()
  const server = res.data || []

  const merged = [...server, ...local.filter(l => !server.some(s => String(s.id) === String(l.id)))]
  setUsers(merged)
    } catch (err) {
  console.error('Fetch users error', err)
  const local = loadLocalUsers()
  setUsers(local)
    } finally {
      setLoading(false)
    }
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function normalizeFormData(raw) {
    const skills = raw.skills ? raw.skills.split(',').map(s => s.trim()).filter(Boolean) : []
    return { ...raw, skills }
  }

  async function handleCreate(e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const payload = normalizeFormData(form)
      const res = await axios.post(API, payload)
      setUsers((s) => [...s, res.data])
      setForm({ name: '', email: '', password: '', title: '', summary: '', skills: '' })
      setSuccess('Account created and saved to database')
      window.alert('Account created and saved to database')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      console.error('Create error', err)
      if (!err.response) {
        const payload = normalizeFormData(form)
        const localId = `local-${Date.now()}`
        const localUser = { id: localId, ...payload }
        const local = loadLocalUsers()
        local.push(localUser)
        try {
          localStorage.setItem('localUsers', JSON.stringify(local))
        } catch (e) {
          console.error('localStorage error', e)
        }
        setUsers((s) => [...s, localUser])
        setForm({ name: '', email: '', password: '', title: '', summary: '', skills: '' })
        setSuccess('Saved locally (server unreachable).')
        setTimeout(() => setSuccess(null), 4000)
      } else {
        const msg = err.response?.data ? JSON.stringify(err.response.data) : err.message || 'Create failed'
        setError('Unable to create account: ' + msg)
      }
    } finally {
      setSubmitting(false)
    }
  }

  async function handleUpdate(e) {
    e.preventDefault()
    if (!editingId) return
    setSubmitting(true)
    setError(null)
    try {
      if (String(editingId).startsWith('local-')) {
        const payload = normalizeFormData(form)
        const updatedLocal = { id: editingId, ...payload }
        const local = loadLocalUsers().map(u => (String(u.id) === String(editingId) ? updatedLocal : u))
        try {
          localStorage.setItem('localUsers', JSON.stringify(local))
        } catch (e) {
          console.error('localStorage error', e)
        }
        setUsers((s) => s.map((u) => (String(u.id) === String(editingId) ? updatedLocal : u)))
        setEditingId(null)
        setForm({ name: '', email: '', password: '', title: '', summary: '', skills: '' })
        setSuccess('Updated locally (not synced to server).')
        setTimeout(() => setSuccess(null), 3000)
        return
      }
      const payload = normalizeFormData(form)
      const res = await axios.put(`${API}/${editingId}`, payload)
      setUsers((s) => s.map((u) => (u.id === editingId ? res.data : u)))
      setEditingId(null)
      setForm({ name: '', email: '', password: '', title: '', summary: '', skills: '' })
      setSuccess('User updated and saved to database')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      console.error('Update error', err)
      const msg = err.response?.data ? JSON.stringify(err.response.data) : err.message || 'Update failed'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this user?')) return
    setSubmitting(true)
    setError(null)
    try {
      if (String(id).startsWith('local-')) {
        const local = loadLocalUsers().filter(u => String(u.id) !== String(id))
        try { localStorage.setItem('localUsers', JSON.stringify(local)) } catch (e) { console.error('localStorage error', e) }
        setUsers((s) => s.filter((u) => String(u.id) !== String(id)))
        setSuccess('Local user removed')
        setTimeout(() => setSuccess(null), 3000)
      } else {
        await axios.delete(`${API}/${id}`)
        setUsers((s) => s.filter((u) => u.id !== id))
        setSuccess('User deleted from database')
        setTimeout(() => setSuccess(null), 3000)
      }
    } catch (err) {
      console.error('Delete error', err)
      const msg = err.response?.data ? JSON.stringify(err.response.data) : err.message || 'Delete failed'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  function startEdit(u) {
    setEditingId(u.id)
    setForm({
      name: u.name || '',
      email: u.email || '',
      password: u.password || '',
      title: u.title || '',
      summary: u.summary || '',
      skills: (u.skills || []).join(', ')
    })
  }

  function cancelEdit() {
    setEditingId(null)
    setForm({ name: '', email: '', password: '', title: '', summary: '', skills: '' })
  }

  return (
    <div className="card">
      <div className="card-top">
        <div className="avatar-badge">{editingId ? 'E' : 'S'}</div>
        <div>
          <h2>{editingId ? 'Edit User' : 'Sign Up'}</h2>
          <div className="subtle">Create an account to save to your local JSON database</div>
        </div>
      </div>
      <form onSubmit={editingId ? handleUpdate : handleCreate}>
        <label>
          Name
          <input name="name" value={form.name} onChange={handleChange} required />
        </label>
        <label>
          Email
          <input name="email" value={form.email} onChange={handleChange} required />
        </label>
        <label>
          Password
          <input name="password" type="password" value={form.password} onChange={handleChange} required />
        </label>
        <label>
          Title
          <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Frontend Developer" />
        </label>
        <label>
          Summary
          <textarea name="summary" value={form.summary} onChange={handleChange} rows={3} />
        </label>
        <label>
          Skills (comma separated)
          <input name="skills" value={form.skills} onChange={handleChange} placeholder="React, JavaScript" />
        </label>
        <div style={{ marginTop: 8 }}>
          <button type="submit" className="btn" disabled={submitting}>
            {submitting ? 'Sending...' : editingId ? 'Update' : 'Create account'}
          </button>
          {editingId && (
            <button type="button" className="btn secondary" style={{ marginLeft: 8 }} onClick={cancelEdit} disabled={submitting}>
              Cancel
            </button>
          )}
        </div>
      </form>

   
      {error && <div className="message error">{error}</div>}
      {success && <div className="message success">{success}</div>}

      <hr />

      <h3>Saved users</h3>
      {loading ? (
        <p>Loading...</p>
      ) : users.length === 0 ? (
        <p>No users yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Title</th>
              <th>Skills</th>
              <th>Summary</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const skills = Array.isArray(u.skills)
                ? u.skills
                : u.skills
                ? String(u.skills).split(',').map(s => s.trim()).filter(Boolean)
                : []
              return (
                <tr key={u.id} className="table-row">
                  <td style={{ padding: 12 }}>
                      <div style={{ fontWeight: 700 }}>{u.name}</div>
                    </td>
                    <td style={{ padding: 12 }}>{u.email}</td>
                    <td style={{ padding: 12 }}>{u.title || '-'}</td>
                    <td style={{ padding: 12, minWidth: 160 }}>
                      <div>
                        {skills.length === 0 ? (
                          <span className="muted">-</span>
                        ) : (
                          skills.slice(0, 6).map((s, i) => (
                            <span key={i} className={`chip ${i % 3 === 0 ? 'purple' : i % 3 === 1 ? 'teal' : 'orange'}`}>{s}</span>
                          ))
                        )}
                      </div>
                    </td>
                    <td style={{ padding: 12, maxWidth: 320 }}>
                      <div style={{ color: '#374151' }}>{u.summary ? u.summary : '-'}</div>
                    </td>
                  <td style={{ padding: 12 }}>
                    <div className="actions">
                      <button className="edit" onClick={() => startEdit(u)}>Edit</button>
                      <button className="delete" onClick={() => handleDelete(u.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}
