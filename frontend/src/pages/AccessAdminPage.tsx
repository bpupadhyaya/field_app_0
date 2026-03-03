import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { RoleAccess } from '../types/models'

export function AccessAdminPage() {
  const [matrix, setMatrix] = useState<RoleAccess[]>([])
  const [newRole, setNewRole] = useState('')

  async function refresh() {
    setMatrix(await api.listAccessMatrix())
  }

  useEffect(() => {
    refresh()
  }, [])

  async function createRole() {
    if (!newRole.trim()) return
    await api.createRole(newRole.trim())
    setNewRole('')
    await refresh()
  }

  async function toggle(roleName: string, resourceType: 'EMPLOYEE' | 'EQUIPMENT', canRead: boolean, canWrite: boolean) {
    await api.updatePermission(roleName, resourceType, canRead, canWrite)
    await refresh()
  }

  return (
    <section>
      <h1>Access Administration</h1>
      <p>Role-based permissions for Employee and Equipment data access.</p>

      <div className="search-row">
        <input value={newRole} onChange={e => setNewRole(e.target.value)} placeholder="New Role Name" />
        <button onClick={createRole}>Create Role</button>
      </div>

      {matrix.map(role => (
        <div className="card" key={role.roleName}>
          <h3>{role.roleName}</h3>
          <table>
            <thead>
              <tr><th>Resource</th><th>Read</th><th>Write</th><th>Action</th></tr>
            </thead>
            <tbody>
              {role.permissions.map(p => (
                <tr key={`${role.roleName}-${p.resourceType}`}>
                  <td>{p.resourceType}</td>
                  <td><span className={`status-pill ${p.canRead ? 'status-up' : 'status-down'}`}>{p.canRead ? 'ENABLED' : 'DISABLED'}</span></td>
                  <td><span className={`status-pill ${p.canWrite ? 'status-up' : 'status-down'}`}>{p.canWrite ? 'ENABLED' : 'DISABLED'}</span></td>
                  <td>
                    <div className="action-row">
                      <button onClick={() => toggle(role.roleName, p.resourceType, !p.canRead, p.canWrite)}>Toggle Read</button>
                      <button onClick={() => toggle(role.roleName, p.resourceType, p.canRead, !p.canWrite)}>Toggle Write</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </section>
  )
}
