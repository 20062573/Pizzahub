import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { orderAPI } from '../../services/api';

const STATUSES = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
const STATUS_LABELS = { pending: 'Pending', confirmed: 'Confirmed', preparing: 'Preparing',
  out_for_delivery: 'Out for Delivery', delivered: 'Delivered', cancelled: 'Cancelled' };

export default function ManageOrders() {
  const [orders,     setOrders]     = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [filter,     setFilter]     = useState('');
  const [expanded,   setExpanded]   = useState(null);

  const load = (status) => {
    setLoading(true);
    orderAPI.getAllOrders(status ? { status } : {})
      .then(({ data }) => setOrders(data.orders))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => load(''), []);

  const handleFilter = (status) => { setFilter(status); load(status); };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await orderAPI.updateStatus(orderId, newStatus);
      toast.success(`Order status updated to "${STATUS_LABELS[newStatus]}"!`);
      load(filter);
    } catch (err) { toast.error('Failed to update status'); }
  };

  return (
    <div>
      <h1 style={{ fontFamily: 'Playfair Display', fontSize: '1.8rem', fontWeight: 800, marginBottom: 28 }}>
        Manage Orders 📦
      </h1>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
        {[['', 'All Orders'], ...STATUSES.map(s => [s, STATUS_LABELS[s]])].map(([val, label]) => (
          <button key={val} onClick={() => handleFilter(val)}
            style={{ padding: '7px 16px', borderRadius: 50, border: '2px solid ' + (filter === val ? '#e63946' : '#e9ecef'),
                     background: filter === val ? '#e63946' : '#fff', color: filter === val ? '#fff' : '#333',
                     fontWeight: 500, fontSize: '0.85rem', cursor: 'pointer' }}>
            {label}
          </button>
        ))}
      </div>

      {loading ? <div className="spinner" /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {orders.length === 0 && (
            <div style={{ textAlign: 'center', padding: 60, color: '#6c757d' }}>No orders found.</div>
          )}
          {orders.map(order => (
            <div key={order._id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {/* Order header */}
              <div
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px',
                         cursor: 'pointer', flexWrap: 'wrap', gap: 10 }}
                onClick={() => setExpanded(expanded === order._id ? null : order._id)}
              >
                <div>
                  <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                  <span style={{ color: '#6c757d', fontSize: '0.85rem', marginLeft: 12 }}>
                    {order.customer?.name} · {new Date(order.createdAt).toLocaleString()}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <strong style={{ color: '#e63946' }}>${order.pricing.total.toFixed(2)}</strong>
                  <span className={`status-${order.status}`} style={{ fontWeight: 600, textTransform: 'capitalize' }}>
                    ● {STATUS_LABELS[order.status]}
                  </span>
                  <span>{expanded === order._id ? '▲' : '▼'}</span>
                </div>
              </div>

              {/* Expanded detail */}
              {expanded === order._id && (
                <div style={{ padding: '0 20px 20px', borderTop: '1px solid #f5f5f5' }}>
                  <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', marginTop: 16 }}>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ marginBottom: 8 }}>Items</h4>
                      {order.items.map((item, i) => (
                        <div key={i} style={{ fontSize: '0.9rem', marginBottom: 4 }}>
                          • {item.pizzaName} ({item.size}) × {item.quantity} — ${(item.unitPrice * item.quantity).toFixed(2)}
                        </div>
                      ))}
                    </div>
                    <div>
                      <h4 style={{ marginBottom: 8 }}>Delivery Address</h4>
                      <p style={{ fontSize: '0.9rem', color: '#444' }}>
                        {order.deliveryAddress?.street}<br />
                        {order.deliveryAddress?.city}, {order.deliveryAddress?.zip}
                      </p>
                    </div>
                    <div>
                      <h4 style={{ marginBottom: 8 }}>Customer</h4>
                      <p style={{ fontSize: '0.9rem' }}>{order.customer?.name}</p>
                      <p style={{ fontSize: '0.85rem', color: '#6c757d' }}>{order.customer?.email}</p>
                    </div>
                  </div>

                  {/* Status update */}
                  <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
                    <label style={{ fontWeight: 600, fontSize: '0.9rem' }}>Update Status:</label>
                    <select
                      value={order.status}
                      onChange={e => handleStatusUpdate(order._id, e.target.value)}
                      style={{ padding: '8px 14px', borderRadius: 8, border: '2px solid #e9ecef', outline: 'none' }}
                    >
                      {STATUSES.map(s => (
                        <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
