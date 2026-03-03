import { FormEvent, useEffect, useState } from 'react'
import { api } from '../api/client'
import { User } from '../types/models'

export function UserAdminPage() {
  const [users, setUsers] = useState<User[]>([])
  const [roles, setRoles] = useState<string[]>([])
  const [form, setForm] = useState({ username: '', email: '', password: '', enabled: true, roles: 'EMPLOYEE_MANAGER' })

  async function refresh() {
    const [userRows, roleRows] = await Promise.all([api.listUsers(), api.listRoles()])
    setUsers(userRows)
    setRoles(roleRows)
  }

  useEffect(() => {
    refresh()
  }, [])

  async function createUser(e: FormEvent) {
    e.preventDefault()
    await api.createUser({
      username: form.username,
      email: form.email,
      password: form.password,
      enabled: form.enabled,
      roles: form.roles.split(',').map(r => r.trim()).filter(Boolean),
    })
    setForm({ username: '', email: '', password: '', enabled: true, roles: 'EMPLOYEE_MANAGER' })
    await refresh()
  }

  async function deleteUser(id: number) {
    await api.deleteUser(id)
    await refresh()
  }

  return (
    <section>
      <h1>User Administration</h1>
      <p>Available roles: {roles.join(', ')}</p>

      <form className="grid-form" onSubmit={createUser}>
        <input placeholder="Username" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} required />
        <input placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
        <input placeholder="Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
        <input placeholder="Roles (comma separated)" value={form.roles} onChange={e => setForm({ ...form, roles: e.target.value })} required />
        <label>
          <input type="checkbox" checked={form.enabled} onChange={e => setForm({ ...form, enabled: e.target.checked })} /> Enabled
        </label>
        <button type="submit">Create User</button>
      </form>

      <table>
        <thead>
          <tr><th>ID</th><th>Username</th><th>Email</th><th>Enabled</th><th>Roles</th><th>Action</th></tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td className="num">{u.id}</td>
              <td>{u.username}</td>
              <td>{u.email}</td>
              <td><span className={`status-pill ${u.enabled ? 'status-up' : 'status-down'}`}>{u.enabled ? 'ACTIVE' : 'DISABLED'}</span></td>
              <td>{u.roles.join(', ')}</td>
              <td><button onClick={() => deleteUser(u.id)}>Delete</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
