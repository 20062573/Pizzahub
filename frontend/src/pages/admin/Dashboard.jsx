import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderAPI } from '../../services/api';

export default function Dashboard() {
  const [stats,   setStats]   = useState(null);
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([orderAPI.getDashboard(), orderAPI.getAllOrders({ limit: 5 })])
      .then(([s, o]) => { setStats(s.data.stats); setOrders(o.data.orders); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner" />;

  const statCards = [
    { label: 'Total Orders',    val: stats?.totalOrders    ?? 0, icon: '📦', color: '#2196f3' },
    { label: "Today's Orders",  val: stats?.todayOrders    ?? 0, icon: '📅', color: '#e63946' },
    { label: 'Pending Orders',  val: stats?.pendingOrders  ?? 0, icon: '⏳', color: '#f4a261' },
    { label: 'Total Revenue',   val: `$${(stats?.totalRevenue ?? 0).toFixed(2)}`, icon: '💰', color: '#4caf50' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'Playfair Display', fontSize: '2rem', fontWeight: 800 }}>Dashboard 📊</h1>
        <span style={{ color: '#6c757d', fontSize: '0.85rem' }}>{new Date().toDateString()}</span>
      </div>

      {/* Stat cards */}
      <div style={styles.statGrid}>
        {statCards.map(s => (
          <div key={s.label} className="card" style={{ padding: 24 }}>
            <div style={{ fontSize: '2rem', marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: s.color, fontFamily: 'Playfair Display' }}>{s.val}</div>
            <div style={{ color: '#6c757d', fontSize: '0.9rem', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div style={styles.quickLinks}>
        <Link to="/admin/menu"   className="btn btn-primary">🍕 Manage Menu</Link>
        <Link to="/admin/orders" className="btn btn-outline">📦 Manage Orders</Link>
      </div>

      {/* Recent orders */}
      <div className="card" style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontFamily: 'Playfair Display', fontSize: '1.3rem', fontWeight: 700 }}>Recent Orders</h2>
          <Link to="/admin/orders" style={{ color: '#e63946', fontWeight: 500, fontSize: '0.9rem' }}>View All →</Link>
        </div>
        <table style={styles.table}>
          <thead>
            <tr style={{ background: '#f8f9fa' }}>
              {['Order ID', 'Customer', 'Items', 'Total', 'Status'].map(h => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order._id} style={{ borderBottom: '1px solid #f5f5f5' }}>
                <td style={styles.td}>#{order._id.slice(-6).toUpperCase()}</td>
                <td style={styles.td}>{order.customer?.name || 'N/A'}</td>
                <td style={styles.td}>{order.items.length} item(s)</td>
                <td style={styles.td}><strong style={{ color: '#e63946' }}>${order.pricing.total.toFixed(2)}</strong></td>
                <td style={styles.td}>
                  <span style={{ fontWeight: 600, textTransform: 'capitalize' }} className={`status-${order.status}`}>
                    {order.status.replace('_', ' ')}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  statGrid:   { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 20, marginBottom: 28 },
  quickLinks: { display: 'flex', gap: 12, marginBottom: 28 },
  table:      { width: '100%', borderCollapse: 'collapse' },
  th:         { padding: '10px 12px', textAlign: 'left', fontWeight: 600, fontSize: '0.88rem', color: '#6c757d' },
  td:         { padding: '12px 12px', fontSize: '0.9rem' },
};
