import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { orderAPI } from '../services/api';

const STATUS_STEPS = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];
const STATUS_LABELS = {
  pending: 'Order Placed', confirmed: 'Confirmed', preparing: 'Preparing',
  out_for_delivery: 'Out for Delivery', delivered: 'Delivered', cancelled: 'Cancelled',
};

function OrderDetail({ orderId }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getById(orderId).then(({ data }) => setOrder(data.order)).finally(() => setLoading(false));
  }, [orderId]);

  if (loading) return <div className="spinner" />;
  if (!order)  return <p>Order not found.</p>;

  const stepIdx = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="card" style={{ padding: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
        <div>
          <h2 style={{ fontFamily: 'Playfair Display', fontSize: '1.4rem', fontWeight: 700 }}>
            Order #{order._id.slice(-8).toUpperCase()}
          </h2>
          <p style={{ color: '#6c757d', fontSize: '0.85rem' }}>{new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <span style={{ fontWeight: 700, textTransform: 'capitalize' }} className={`status-${order.status}`}>
          ● {STATUS_LABELS[order.status] || order.status}
        </span>
      </div>

      {/* Progress tracker */}
      {order.status !== 'cancelled' && (
        <div style={styles.tracker}>
          {STATUS_STEPS.map((step, i) => (
            <div key={step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
              <div style={{ ...styles.dot, ...(i <= stepIdx ? styles.dotActive : {}) }}>
                {i < stepIdx ? '✓' : i === stepIdx ? '●' : '○'}
              </div>
              <span style={{ fontSize: '0.7rem', marginTop: 4, textAlign: 'center', color: i <= stepIdx ? '#e63946' : '#aaa' }}>
                {STATUS_LABELS[step]}
              </span>
              {i < STATUS_STEPS.length - 1 && (
                <div style={{ ...styles.line, ...(i < stepIdx ? styles.lineActive : {}) }} />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Items */}
      <h4 style={{ marginBottom: 12 }}>Items Ordered</h4>
      {order.items.map((item, i) => (
        <div key={i} style={styles.itemRow}>
          <div>
            <strong>{item.pizzaName}</strong>
            <span style={{ color: '#6c757d', fontSize: '0.85rem' }}> · {item.size} · {item.crust}</span>
            {item.toppings?.length > 0 && <span style={{ color: '#6c757d', fontSize: '0.85rem' }}> · {item.toppings.join(', ')}</span>}
            <span style={{ color: '#6c757d', fontSize: '0.85rem' }}> × {item.quantity}</span>
          </div>
          <strong>${(item.unitPrice * item.quantity).toFixed(2)}</strong>
        </div>
      ))}

      {/* Pricing */}
      <div style={{ borderTop: '1px solid #eee', marginTop: 16, paddingTop: 16 }}>
        <div style={styles.pricingRow}><span>Subtotal</span><span>${order.pricing.subtotal.toFixed(2)}</span></div>
        <div style={styles.pricingRow}><span>Delivery</span><span>${order.pricing.deliveryFee.toFixed(2)}</span></div>
        <div style={styles.pricingRow}><span>Tax</span><span>${order.pricing.tax.toFixed(2)}</span></div>
        <div style={{ ...styles.pricingRow, fontWeight: 800, fontSize: '1.05rem' }}>
          <span>Total</span><span style={{ color: '#e63946' }}>${order.pricing.total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}

export default function OrderHistory() {
  const { id } = useParams();
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      orderAPI.getMyOrders().then(({ data }) => setOrders(data.orders)).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [id]);

  if (id) return (
    <div className="section"><div className="container">
      <Link to="/orders" style={{ color: '#e63946', marginBottom: 20, display: 'block' }}>← Back to Orders</Link>
      <OrderDetail orderId={id} />
    </div></div>
  );

  return (
    <div className="section">
      <div className="container">
        <h1 style={{ fontFamily: 'Playfair Display', fontSize: '2rem', fontWeight: 800, marginBottom: 32 }}>My Orders 📦</h1>
        {loading ? <div className="spinner" /> : orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60 }}>
            <div style={{ fontSize: '4rem' }}>📭</div>
            <h3 style={{ marginTop: 12 }}>No orders yet</h3>
            <p style={{ color: '#6c757d', marginBottom: 20 }}>Start by ordering some delicious pizza!</p>
            <Link to="/menu" className="btn btn-primary">Browse Menu</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {orders.map(order => (
              <div key={order._id} className="card" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <p style={{ fontWeight: 700 }}>#{order._id.slice(-8).toUpperCase()}</p>
                  <p style={{ color: '#6c757d', fontSize: '0.85rem' }}>{new Date(order.createdAt).toLocaleDateString()} · {order.items.length} item(s)</p>
                </div>
                <span className={`status-${order.status}`} style={{ fontWeight: 600, textTransform: 'capitalize' }}>● {STATUS_LABELS[order.status]}</span>
                <strong style={{ color: '#e63946' }}>${order.pricing.total.toFixed(2)}</strong>
                <Link to={`/orders/${order._id}`} className="btn btn-outline" style={{ padding: '8px 18px' }}>View Details</Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  tracker:    { display: 'flex', justifyContent: 'space-between', marginBottom: 28, position: 'relative' },
  dot:        { width: 28, height: 28, borderRadius: '50%', border: '2px solid #ddd', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', color: '#aaa', background: '#fff', zIndex: 1 },
  dotActive:  { border: '2px solid #e63946', color: '#e63946', fontWeight: 700 },
  line:       { position: 'absolute', top: 14, left: '50%', width: '100%', height: 2, background: '#eee', zIndex: 0 },
  lineActive: { background: '#e63946' },
  itemRow:    { display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f5f5f5' },
  pricingRow: { display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.9rem' },
};
