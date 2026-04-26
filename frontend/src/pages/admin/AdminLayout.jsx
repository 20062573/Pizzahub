import { Link, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navLinks = [
  { to: '/admin',        label: '📊 Dashboard'   },
  { to: '/admin/menu',   label: '🍕 Manage Menu'  },
  { to: '/admin/orders', label: '📦 Orders'        },
];

export default function AdminLayout() {
  const location = useLocation();
  const { user } = useAuth();

  return (
    <div style={styles.wrapper}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.sideHeader}>
          <div style={styles.avatar}>👑</div>
          <div>
            <div style={styles.adminName}>{user?.name}</div>
            <div style={styles.adminRole}>Administrator</div>
          </div>
        </div>
        <nav>
          {navLinks.map(({ to, label }) => (
            <Link key={to} to={to}
              style={{ ...styles.navLink, ...(location.pathname === to ? styles.navActive : {}) }}>
              {label}
            </Link>
          ))}
          <Link to="/" style={{ ...styles.navLink, marginTop: 'auto', color: '#aaa' }}>← Back to Store</Link>
        </nav>
      </aside>

      {/* Main */}
      <main style={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}

const styles = {
  wrapper:    { display: 'flex', minHeight: '100vh' },
  sidebar:    { width: 240, background: '#1a1a2e', padding: '28px 0', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh' },
  sideHeader: { padding: '0 20px 24px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', gap: 12, alignItems: 'center' },
  avatar:     { width: 40, height: 40, background: '#e63946', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' },
  adminName:  { color: '#fff', fontWeight: 600, fontSize: '0.9rem' },
  adminRole:  { color: '#aaa', fontSize: '0.75rem' },
  navLink:    { display: 'block', padding: '13px 20px', color: '#ccc', fontWeight: 500, fontSize: '0.9rem', borderLeft: '3px solid transparent', transition: 'all 0.2s' },
  navActive:  { color: '#fff', borderLeft: '3px solid #e63946', background: 'rgba(230,57,70,0.1)' },
  main:       { flex: 1, padding: '36px 40px', background: '#f8f9fa', minWidth: 0 },
};
