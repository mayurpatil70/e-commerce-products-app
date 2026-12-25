import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { api, picture } from '../api.js'
import { Field, Loaded, Problem, Title, useAction, useLoad } from '../components/ui.jsx'
import { rupees } from '../format.js'
import { MOMENTS } from '../site.js'
import { useStore } from '../store.jsx'
import { ConfirmButton, PicturePicker, Table, toNumber } from './parts.jsx'

export function Products() {
  const products = useLoad('products', () => api.get('/admin/products'))
  const [q, setQ] = useState('')
  return (
    <>
      <div className="head"><Title>Products</Title><Link className="btn" to="/admin/products/new">Add product</Link></div>
      <input type="search" aria-label="Find a product" placeholder="Find a product" value={q} onChange={(e) => setQ(e.target.value)} />
      <Loaded from={products}>
        {(list) => (
          <Table head={['', 'Product', 'Department', 'Price', 'Stock', 'Sold', '']}>
            {list.filter((p) => `${p.name} ${p.categoryName}`.toLowerCase().includes(q.toLowerCase())).map((p) => (
              <tr key={p.id}>
                <td><img src={picture(p.imageUrl)} alt="" width="40" height="50" /></td>
                <td><Link to={`/admin/products/${p.id}`}>{p.name}</Link></td>
                <td>{p.categoryName}</td><td>{rupees(p.price)}</td><td>{p.stock}</td><td>{p.soldCount}</td>
                <td>{!p.active && <span className="badge">Hidden</span>}</td>
              </tr>
            ))}
          </Table>
        )}
      </Loaded>
    </>
  )
}

const BLANK = { name: '', brand: '', categoryId: '', moment: '', description: '', details: '', mrp: '', price: '', imageUrl: '', images: [], active: true, variants: [{ label: 'Standard', stock: '' }] }

export function ProductForm() {
  const { id } = useParams()
  const product = useLoad(id, () => (id === 'new' ? Promise.resolve(BLANK) : api.get(`/admin/products/${id}`)))
  return <Loaded from={product}>{(p) => <Form key={id} id={id} product={p} />}</Loaded>
}

function Form({ id, product }) {
  const isNew = id === 'new'
  const { categories, notify, loadCategories } = useStore()
  const navigate = useNavigate()
  const [form, setForm] = useState({ ...product, variants: product.variants.map((v, i) => ({ ...v, key: i, stockWas: isNew ? null : v.stock })) })
  const { busy, error, run } = useAction()
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const setVariant = (key, values) => setForm({ ...form, variants: form.variants.map((v) => (v.key === key ? { ...v, ...values } : v)) })
  const addVariants = (labels) => {
    const start = Math.max(-1, ...form.variants.map((v) => v.key)) + 1
    setForm({ ...form, variants: [...form.variants.filter((v) => v.label !== 'Standard' || v.stock !== ''), ...labels.map((label, i) => ({ key: start + i, label, stock: '', stockWas: null }))] })
  }
  const save = (e) => {
    e.preventDefault()
    run(async () => {
      const body = {
        ...form,
        categoryId: toNumber(form.categoryId), mrp: toNumber(form.mrp), price: toNumber(form.price),
        images: form.images.filter(Boolean),
        // If a size was renamed, its old stock figure no longer applies.
        variants: form.variants.map((v) => ({ label: v.label.trim(), stock: toNumber(v.stock), stockWas: product.variants.some((o) => o.label === v.label.trim()) ? v.stockWas : null })),
      }
      await (isNew ? api.post('/admin/products', body) : api.put(`/admin/products/${id}`, body))
      notify('Product saved')
      loadCategories()
      navigate('/admin/products')
    })
  }
  const remove = () => run(async () => {
    await api.delete(`/admin/products/${id}`)
    notify('Product deleted')
    navigate('/admin/products')
  })
  return (
    <form className="form wide" onSubmit={save}>
      <Title>{isNew ? 'Add product' : form.name || 'Product'}</Title>
      <Field label="Product name" required maxLength={160} value={form.name} onChange={set('name')} />
      <div className="three">
        <Field label="Department" as="select" required value={form.categoryId} onChange={set('categoryId')}>
          <option value="">Choose</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Field>
        <Field label="Occasion" as="select" value={form.moment} onChange={set('moment')}>
          <option value="">None</option>
          {MOMENTS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
        </Field>
        <Field label="Brand" maxLength={80} value={form.brand} onChange={set('brand')} />
      </div>
      <div className="two">
        <Field label="MRP in rupees" type="number" min={1} step={1} required value={form.mrp} onChange={set('mrp')} />
        <Field label="Selling price in rupees" type="number" min={1} max={form.mrp || undefined} step={1} required value={form.price} onChange={set('price')} />
      </div>
      <PicturePicker label="Main picture" value={form.imageUrl} onChange={(imageUrl) => setForm((f) => ({ ...f, imageUrl }))} />
      {form.images.map((url, i) => <PicturePicker key={i} label={`Extra picture ${i + 1}`} value={url} onChange={(next) => setForm((f) => ({ ...f, images: next ? f.images.map((x, j) => (j === i ? next : x)) : f.images.filter((_, j) => j !== i) }))} />)}
      {form.images.length < 8 && form.images.every(Boolean) && <button type="button" className="btn ghost" onClick={() => setForm({ ...form, images: [...form.images, ''] })}>Add another picture</button>}
      <Field label="Description" as="textarea" rows={3} maxLength={5000} value={form.description} onChange={set('description')} />
      <Field label="Details, one per line" hint="For example: Fabric: 100% cotton" as="textarea" rows={5} maxLength={3000} value={form.details} onChange={set('details')} />
      <fieldset>
        <legend>Sizes or options</legend>
        <p className="muted">For a product with no sizes, keep one option named Standard.</p>
        {form.variants.map((v) => (
          <div key={v.key} className="variant">
            <Field label="Name" required maxLength={40} value={v.label} onChange={(e) => setVariant(v.key, { label: e.target.value })} />
            <Field label="Stock" type="number" min={0} step={1} required value={v.stock} onChange={(e) => setVariant(v.key, { stock: e.target.value })} />
            {form.variants.length > 1 && <button type="button" className="link" onClick={() => setForm({ ...form, variants: form.variants.filter((x) => x.key !== v.key) })}>Remove</button>}
          </div>
        ))}
        <div className="row">
          <button type="button" className="btn ghost" onClick={() => addVariants([''])}>Add option</button>
          {isNew && form.variants.length === 1 && <button type="button" className="btn ghost" onClick={() => addVariants(['S', 'M', 'L', 'XL', 'XXL'])}>Use S to XXL</button>}
        </div>
      </fieldset>
      <label className="check"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />Show on the website</label>
      <Problem>{error}</Problem>
      <div className="row">
        <button className="btn" disabled={busy}>Save product</button>
        <Link className="btn ghost" to="/admin/products">Close</Link>
        {!isNew && <ConfirmButton question="Delete for good?" onConfirm={remove}>Delete product</ConfirmButton>}
      </div>
    </form>
  )
}
