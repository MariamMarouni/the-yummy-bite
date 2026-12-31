import { useState } from 'react'
import { API } from '../api'
import { useNavigate } from 'react-router-dom'
import '../css/ContactUs.css'   // nafs style l form

const Login = () => {
  const [isSignup, setIsSignup] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [msg, setMsg] = useState('')
  const navigate=useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch(`${API}/${isSignup ? 'signup' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) return setMsg(data.error)
      if (isSignup) {
        setIsSignup(false)
        return setMsg('Account created, please log in')
      }
      localStorage.setItem('token', data.token)
      localStorage.setItem('role', data.role)
      localStorage.setItem('name',data.name)
      navigate(data.role==='admin' ? '/Admin' :'/Menu')
    } catch {
      setMsg('Server is not responding')
    }
  }

  return (
    <div className="contact-page">
      <form className="contact-form" onSubmit={submit}>
        <h2>{isSignup ? 'Sign Up 🎀' : 'Log In 🎀'}</h2>
        {isSignup && <input name="name" placeholder="Name" onChange={change} required />}
        <input name="email" type="email" placeholder="Email" onChange={change} required />
        <input name="password" type="password" placeholder="Password" onChange={change} required />
        <button type="submit">{isSignup ? 'Sign Up' : 'Log In'}</button>
        <button type="button" onClick={() => setIsSignup(!isSignup)}>
          {isSignup ? 'I have an account' : 'Create an account'}
        </button>
        {msg && <p>{msg}</p>}
      </form>
    </div>
  )
}

export default Login