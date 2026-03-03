import { FormEvent, useState } from 'react'
import { api } from '../api/client'

export function EquipmentCreatePage() {
  const [form, setForm] = useState({
    assetTag: '',
    name: '',
    type: '',
    serialNumber: '',
    status: 'AVAILABLE',
    assignedEmployeeId: '',
  })
  const [message, setMessage] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    await api.createEquipment({
      ...form,
      assignedEmployeeId: form.assignedEmployeeId ? Number(form.assignedEmployeeId) : null,
    })
    setMessage('Equipment created successfully')
    setForm({ assetTag: '', name: '', type: '', serialNumber: '', status: 'AVAILABLE', assignedEmployeeId: '' })
  }

  return (
    <section>
      <h1>Equipment Entry</h1>
      <form className="grid-form" onSubmit={submit}>
        <input placeholder="Asset Tag" value={form.assetTag} onChange={e => setForm({ ...form, assetTag: e.target.value })} required />
        <input placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Type" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} required />
        <input placeholder="Serial Number" value={form.serialNumber} onChange={e => setForm({ ...form, serialNumber: e.target.value })} />
        <input placeholder="Status" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} required />
        <input placeholder="Assigned Employee ID" value={form.assignedEmployeeId} onChange={e => setForm({ ...form, assignedEmployeeId: e.target.value })} />
        <button type="submit">Create Equipment</button>
      </form>
      {message && <p className="success">{message}</p>}
    </section>
  )
}
