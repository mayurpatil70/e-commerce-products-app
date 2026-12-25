import { useState } from 'react'
import { api, picture } from '../api.js'
import { Field, Problem, Title, useAction } from '../components/ui.jsx'
import { useStore } from '../store.jsx'
import { ConfirmButton, PicturePicker, Table } from './parts.jsx'

export default function Categories() {
  const { categories, loadCategories, notify } = useStore()
  const [form, setForm] = useState(null)
  const { busy, error, run, setError } = useAction()
  const open = (value) => {
    setError('')
    setForm(value)
  }
  const save = (e) => {
    e.preventDefault()
    run(async () => {
      const body = { name: form.name, imageUrl: form.imageUrl, sortOrder: Number(form.sortOrder) }
      await (form.id ? api.put(`/admin/categories/${form.id}`, body) : api.post('/admin/categories', body))
      await loadCategories()
      setForm(null)
      notify('Department saved')
    })
  }
  const remove = (id) => run(async () => {
    await api.delete(`/admin/categories/${id}`)
    await loadCategories()
    notify('Department deleted')
  })
  return (
    <>
      <div className="head"><Title>Departments</Title><button className="btn" onClick={() => open({ name: '', imageUrl: '', sortOrder: categories.length + 1 })}>Add department</button></div>
      {form && (
        <form className="form panel" key={form.id || 'new'} onSubmit={save}>
          <div className="two">
            <Field label="Name" required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Field label="Position in the menu" type="number" step={1} required value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} />
          </div>
          <PicturePicker label="Picture" value={form.imageUrl} onChange={(imageUrl) => setForm((f) => ({ ...f, imageUrl }))} />
          <div className="row"><button className="btn" disabled={busy}>Save department</button><button type="button" className="btn ghost" onClick={() => setForm(null)}>Close</button></div>
        </form>
      )}
      <Problem>{error}</Problem>
      <Table head={['', 'Name', 'Position', 'Products', '']}>
        {categories.map((c) => (
          <tr key={c.id}>
            <td><img src={picture(c.imageUrl)} alt="" width="40" height="50" /></td><td>{c.name}</td><td>{c.sortOrder}</td><td>{c.productCount}</td>
            <td><div className="row"><button className="link" onClick={() => open(c)}>Edit</button><ConfirmButton question="Delete?" onConfirm={() => remove(c.id)}>Delete</ConfirmButton></div></td>
          </tr>
        ))}
      </Table>
    </>
  )
}
