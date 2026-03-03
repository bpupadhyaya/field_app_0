import { FormEvent, useState } from 'react'
import { api } from '../api/client'

export function EmployeeCreatePage() {
  const [form, setForm] = useState({
    employeeCode: '',
    firstName: '',
    lastName: '',
    department: '',
    email: '',
    phone: '',
  })
  const [message, setMessage] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    await api.createEmployee(form)
    setMessage('Employee created successfully')
    setForm({ employeeCode: '', firstName: '', lastName: '', department: '', email: '', phone: '' })
  }

  return (
    <section>
      <h1>Employee Entry</h1>
      <form className="grid-form" onSubmit={submit}>
        <input placeholder="Employee Code" value={form.employeeCode} onChange={e => setForm({ ...form, employeeCode: e.target.value })} required />
        <input placeholder="First Name" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} required />
        <input placeholder="Last Name" value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} required />
        <input placeholder="Department" value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} required />
        <input placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
        <input placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
        <button type="submit">Create Employee</button>
      </form>
      {message && <p className="success">{message}</p>}
    </section>
  )
}
