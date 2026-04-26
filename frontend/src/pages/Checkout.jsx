import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderAPI } from '../services/api';

export default function Checkout() {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate   = useNavigate();
  const [loading,  setLoading]  = useState(false);
  const [orderType, setOrderType] = useState('delivery');
  const [payMethod, setPayMethod] = useState('cod');
  const [address, setAddress]   = useState({
    street: user?.address?.street || '',
    city:   user?.address?.city   || '',
    state:  user?.address?.state  || '',
    zip:    user?.address?.zip    || '',
  });

  const deliveryFee = orderType === 'pickup' ? 0 : 2.99;
  const tax   = parseFloat((cartTotal * 0.08).toFixed(2));
  const total  = parseFloat((cartTotal + deliveryFee + tax).toFixed(2));

  const handlePlaceOrder = async () => {
    if (orderType === 'delivery' && (!address.street || !address.city || !address.zip)) {
      toast.error('Please fill in your delivery address.'); return;
    }
    setLoading(true);
    try {
      const orderData = {
        items: cart.map(i => ({
          pizza:   i.pizza._id,
          size:    i.size,
          crust:   i.crust,
          toppings: i.toppings,
          quantity: i.quantity,
          specialInstructions: i.specialInstructions,
        })),
        deliveryAddress: address,
        orderType,
        payment: { method: payMethod },
      };

      const { data } = await orderAPI.create(orderData);

      // If card payment, trigger Stripe flow (testing stripe)
      // if (payMethod === 'card') {
      //   await paymentAPI.confirmPayment(data.order._id);
      // }

      clearCart();
      toast.success('Order placed successfully! 🎉');
      navigate(`/orders/${data.order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section">
      <div className="container">
        <h1 style={{ fontFamily: 'Playfair Display', fontSize: '2rem', fontWeight: 800, marginBottom: 32 }}>
          Checkout 💳
        </h1>

        <div style={styles.layout}>
          {/* Left */}
          <div style={{ flex: 1, minWidth: 280 }}>
            {/* Order Type */}
            <div className="card" style={styles.card}>
              <h3 style={styles.cardTitle}>Order Type</h3>
              <div style={{ display: 'flex', gap: 12 }}>
                {[['cod', 'Cash on Delivery']].map(([val, label]) => (
                  <button
                    key={val}
                    onClick={() => setPayMethod(val)}
                    style={{ ...styles.typeBtn, ...(payMethod === val ? styles.typeBtnActive : {}) }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Delivery Address */}
            {orderType === 'delivery' && (
              <div className="card" style={styles.card}>
                <h3 style={styles.cardTitle}>Delivery Address</h3>
                <div className="form-group">
                  <label>Street Address *</label>
                  <input value={address.street} onChange={e => setAddress({...address, street: e.target.value})} placeholder="123 Main St" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label>City *</label>
                    <input value={address.city} onChange={e => setAddress({...address, city: e.target.value})} placeholder="New York" />
                  </div>
                  <div className="form-group">
                    <label>ZIP *</label>
                    <input value={address.zip} onChange={e => setAddress({...address, zip: e.target.value})} placeholder="10001" />
                  </div>
                </div>
                <div className="form-group">
                  <label>State</label>
                  <input value={address.state} onChange={e => setAddress({...address, state: e.target.value})} placeholder="NY" />
                </div>
              </div>
            )}

            {/* Payment */}
            <div className="card" style={styles.card}>
              <h3 style={styles.cardTitle}>Payment Method</h3>
              <div style={{ display: 'flex', gap: 12 }}>
                {[['card', '💳 Credit/Debit Card'], ['cod', '💵 Cash on Delivery']].map(([val, label]) => (
                  <button key={val} onClick={() => setPayMethod(val)}
                    style={{ ...styles.typeBtn, ...(payMethod === val ? styles.typeBtnActive : {}) }}>
                    {label}
                  </button>
                ))}
              </div>
              {/* {payMethod === 'card' && 
                <p style={{ color: '#6c757d', fontSize: '0.85rem', marginTop: 12 }}>
                  💡 In production this connects to Stripe. For now, payment is simulated.
                </p>
              )} */}
            </div>
          </div>

          {/* Right: Summary */}
          <div className="card" style={{ ...styles.card, width: 320, padding: 24 }}>
            <h3 style={styles.cardTitle}>Order Summary</h3>
            {cart.map(item => (
              <div key={item.id} style={styles.summaryItem}>
                <span>{item.pizza.name} × {item.quantity}</span>
                <span>${(item.unitPrice * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div style={{ borderTop: '1px solid #eee', margin: '12px 0' }} />
            <div style={styles.summaryItem}><span>Subtotal</span><span>${cartTotal.toFixed(2)}</span></div>
            <div style={styles.summaryItem}><span>Delivery</span><span>${deliveryFee.toFixed(2)}</span></div>
            <div style={styles.summaryItem}><span>Tax</span><span>${tax.toFixed(2)}</span></div>
            <div style={{ borderTop: '2px solid #e9ecef', margin: '12px 0' }} />
            <div style={{ ...styles.summaryItem, fontWeight: 800, fontSize: '1.15rem' }}>
              <span>Total</span><span style={{ color: '#e63946' }}>${total.toFixed(2)}</span>
            </div>
            <button
              className="btn btn-primary"
              onClick={handlePlaceOrder}
              disabled={loading}
              style={{ width: '100%', justifyContent: 'center', marginTop: 20, padding: '14px' }}
            >
              {loading ? '⏳ Placing Order...' : '🎉 Place Order'}
            </button>
            <p style={{ fontSize: '0.78rem', color: '#aaa', textAlign: 'center', marginTop: 10 }}>
              🔒 Your order is secure
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  layout:        { display: 'flex', gap: 32, alignItems: 'flex-start', flexWrap: 'wrap' },
  card:          { padding: 24, marginBottom: 20 },
  cardTitle:     { fontFamily: 'Playfair Display', fontSize: '1.15rem', fontWeight: 700, marginBottom: 16 },
  typeBtn:       { flex: 1, padding: '12px', border: '2px solid #e9ecef', borderRadius: 12, background: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, cursor: 'pointer', transition: 'all 0.2s', fontSize: '0.9rem', fontWeight: 600 },
  typeBtnActive: { border: '2px solid #e63946', background: '#fff5f5' },
  summaryItem:   { display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.9rem' },
};
