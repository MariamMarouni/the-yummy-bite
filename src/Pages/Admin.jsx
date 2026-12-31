import { useState, useEffect } from 'react'
import { API } from '../api'
import '../css/ContactUs.css'

const empty = { name: '', description: '', sizes: [{ name: 'Small', serves: 6, price: '' }] }
const auth = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` })

const Admin = () => {
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState('')
  const [msg, setMsg] = useState('')

  const load = async () => {
    try {
      setProducts(await (await fetch(`${API}/products`)).json())
      const res = await fetch(`${API}/orders`, { headers: auth() })
      const data = await res.json()
      res.ok ? setOrders(data) : setMsg(data.error)
    } catch { setMsg('Server is not responding') }
  }
  useEffect(() => { load() }, [])

  const send = async (url, options) => {
    try {
      const res = await fetch(API + url, options)
      const data = await res.json()
      setMsg(data.message || data.error)
      if (res.ok) load()
      return res.ok
    } catch { setMsg('Server is not responding') }
  }

  const reset = () => { setForm(empty); setEditId(null); setImage(null); setPreview('') }

  const pickImage = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImage(file)
    const reader = new FileReader()
    reader.onload = () => setPreview(reader.result)   // preview
    reader.readAsDataURL(file)
  }

  const changeSize = (index, key, value) =>
    setForm({ ...form, sizes: form.sizes.map((s, i) => i === index ? { ...s, [key]: value } : s) })

  const save = async (e) => {
    e.preventDefault()
    const body = new FormData()          // la2anno fi soura
    body.append('name', form.name)
    body.append('description', form.description)
    body.append('sizes', JSON.stringify(form.sizes))
    if (image) body.append('image', image)
    const ok = await send(editId ? `/products/${editId}` : '/products',
      { method: editId ? 'PUT' : 'POST', headers: auth(), body })
    if (ok) { e.target.reset(); reset() }
  }

  const edit = (p) => {
    setEditId(p.id)
    setForm({ name: p.name, description: p.description || '', sizes: p.sizes })
    setImage(null)
    setPreview(`${API}/uploads/${p.image}`)
    window.scrollTo(0, 0)
  }

  const remove = (id) => {
    if (window.confirm('Delete this cake?'))
      send(`/products/${id}`, { method: 'DELETE', headers: auth() })
  }

  const setStatus = (id, status) =>
    send(`/orders/${id}`, {
      method: 'PUT',
      headers: { ...auth(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })

  return (
    <div className="contact-page">
      <form className="contact-form" onSubmit={save}>
        <h2>{editId ? 'Edit Cake' : 'Add Cake'} 🎂</h2>
        {msg && <p>{msg}</p>}
        <input placeholder="Name" value={form.name} required
          onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <textarea placeholder="Description" value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <input type="file" accept="image/*" onChange={pickImage} required={!editId} />
        {preview && <img src={preview} alt="preview" width="120" />}
        {form.sizes.map((s, i) => (
          <div key={i}>
            <input placeholder="Size" value={s.name} required
              onChange={(e) => changeSize(i, 'name', e.target.value)} />
            <input type="number" min="1" placeholder="Serves" value={s.serves} required
              onChange={(e) => changeSize(i, 'serves', e.target.value)} />
            <input type="number" min="0.01" step="0.01" placeholder="Price" value={s.price} required
              onChange={(e) => changeSize(i, 'price', e.target.value)} />
          </div>
        ))}
        <button type="button" onClick={() =>
          setForm({ ...form, sizes: [...form.sizes, { name: '', serves: '', price: '' }] })}>
          + Size
        </button>
        <button type="submit">{editId ? 'Update' : 'Add'}</button>
        {editId && <button type="button" onClick={reset}>Cancel</button>}
      </form>

      <h2>Cakes</h2>
      {products.map((p) => (
        <p key={p.id}>
          {p.name} <button onClick={() => edit(p)}>Edit</button>{' '}
          <button onClick={() => remove(p.id)}>Delete</button>
        </p>
      ))}

      <h2>Orders</h2>
      {orders.map((o) => (
        <p key={o.id}>
          #{o.id} {o.name}, {o.phone}, {o.location}, ${o.total}{' '}
          <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>
            {['pending', 'ready', 'delivered', 'cancelled'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </p>
      ))}
    </div>
  )
}

export default Admin