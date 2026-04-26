import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };
  const active = (path) => location.pathname === path ? 'nav-active' : '';

  return (
    <nav style={styles.nav}>
      <div className="container" style={styles.inner}>
        {/* Logo */}
        <Link to="/" style={styles.logo}>
          🍕 <span style={styles.logoText}>PizzaHub</span>
        </Link>

        {/* Desktop Links */}
        <div style={styles.links}>
          <Link to="/"      style={styles.link} className={active('/')}>Home</Link>
          <Link to="/menu"  style={styles.link} className={active('/menu')}>Menu</Link>
          {user && <Link to="/orders" style={styles.link} className={active('/orders')}>My Orders</Link>}
          {isAdmin && <Link to="/admin" style={{ ...styles.link, color: '#f4a261' }}>Admin</Link>}
        </div>

        {/* Right side */}
        <div style={styles.right}>
          {/* Cart */}
          <Link to="/cart" style={styles.cartBtn}>
            🛒
            {cartCount > 0 && <span style={styles.badge}>{cartCount}</span>}
          </Link>

          {/* Auth */}
          {user ? (
            <div style={styles.userMenu}>
              <span style={styles.userName}>👤 {user.name.split(' ')[0]}</span>
              <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '8px' }}>
              <Link to="/login"    className="btn btn-outline" style={{ padding: '8px 18px' }}>Login</Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '8px 18px' }}>Sign Up</Link>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button style={styles.hamburger} onClick={() => setMenuOpen(m => !m)}>☰</button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={styles.mobileMenu}>
          <Link to="/"      onClick={() => setMenuOpen(false)} style={styles.mobileLink}>Home</Link>
          <Link to="/menu"  onClick={() => setMenuOpen(false)} style={styles.mobileLink}>Menu</Link>
          <Link to="/cart"  onClick={() => setMenuOpen(false)} style={styles.mobileLink}>Cart ({cartCount})</Link>
          {user && <Link to="/orders" onClick={() => setMenuOpen(false)} style={styles.mobileLink}>My Orders</Link>}
          {isAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)} style={styles.mobileLink}>Admin</Link>}
          {user
            ? <button onClick={handleLogout} style={{ ...styles.mobileLink, background: 'none', border: 'none', textAlign: 'left', color: '#e63946' }}>Logout</button>
            : <>
                <Link to="/login"    onClick={() => setMenuOpen(false)} style={styles.mobileLink}>Login</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} style={styles.mobileLink}>Sign Up</Link>
              </>
          }
        </div>
      )}
    </nav>
  );
}

const styles = {
  nav: {
    background: '#fff',
    boxShadow: '0 2px 20px rgba(0,0,0,0.08)',
    position: 'sticky', top: 0, zIndex: 1000,
  },
  inner: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    height: 68,
  },
  logo: { display: 'flex', alignItems: 'center', gap: 6, fontSize: '1.4rem' },
  logoText: { fontFamily: 'Playfair Display, serif', fontWeight: 800, color: '#e63946' },
  links: { display: 'flex', gap: 28, '@media(maxWidth:768px)': { display: 'none' } },
  link: { fontWeight: 500, color: '#1a1a2e', fontSize: '0.95rem', transition: 'color 0.2s' },
  right: { display: 'flex', alignItems: 'center', gap: 16 },
  cartBtn: { position: 'relative', fontSize: '1.3rem', cursor: 'pointer' },
  badge: {
    position: 'absolute', top: -6, right: -8,
    background: '#e63946', color: '#fff',
    borderRadius: '50%', width: 18, height: 18,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '0.7rem', fontWeight: 700,
  },
  userMenu: { display: 'flex', alignItems: 'center', gap: 10 },
  userName: { fontWeight: 500, fontSize: '0.9rem' },
  logoutBtn: {
    background: 'transparent', color: '#e63946',
    border: '1px solid #e63946', borderRadius: 50, padding: '6px 14px',
    fontSize: '0.85rem', fontWeight: 500,
  },
  hamburger: {
    display: 'none', background: 'none', fontSize: '1.4rem', border: 'none',
    '@media(maxWidth:768px)': { display: 'block' },
  },
  mobileMenu: {
    display: 'flex', flexDirection: 'column', gap: 0,
    borderTop: '1px solid #eee', background: '#fff',
  },
  mobileLink: {
    padding: '14px 20px', borderBottom: '1px solid #f5f5f5',
    fontWeight: 500, color: '#1a1a2e', display: 'block',
  },
};
