import { Link, useLocation } from 'react-router-dom'
import '../css/NavBar.css'
import logo from '../Assets/logo.jpeg'

export default function Navbar() {
  useLocation()   // ta yet7addas l navbar ma3 kel saf7a

  const token = localStorage.getItem('token')
  const role = localStorage.getItem('role')

  const logout = () => {
    localStorage.clear()
    window.location.href = '/'
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        <img src={logo} alt="Logo" className="logo-image" />
      </Link>

      <div className="navbar-links">
        <Link to="/">Home</Link>
        <Link to="/Menu">Menu</Link>
        <Link to="/About">About</Link>
        <Link to="/Contact">Contact Us</Link>
        {role === 'admin' && <Link to="/Admin">Admin</Link>}
        {token
          ? <Link to="/" onClick={logout}>Logout</Link>
          : <Link to="/Login">Login</Link>}
      </div>

      <Link to="/OrderNow" className="navbar-order">
        Order Now
      </Link>
    </nav>
  )
}