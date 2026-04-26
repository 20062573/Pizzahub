import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, clearCart, cartTotal } = useCart();
  const { user } = useAuth();
  const navigate  = useNavigate();

  const deliveryFee = 2.99;
  const tax = parseFloat((cartTotal * 0.08).toFixed(2));
  const total = parseFloat((cartTotal + deliveryFee + tax).toFixed(2));

  const handleCheckout = () => {
    if (!user) { toast.error('Please login to place an order!'); navigate('/login'); return; }
    if (cart.length === 0) { toast.error('Your cart is empty!'); return; }
    navigate('/checkout');
  };

  if (cart.length === 0) {
    return (
      <div className="section" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '5rem', marginBottom: 20 }}>🛒</div>
        <h2 style={{ fontFamily: 'Playfair Display', fontSize: '1.8rem' }}>Your cart is empty</h2>
        <p style={{ color: '#6c757d', marginBottom: 24 }}>Add some delicious pizzas to get started!</p>
        <Link to="/menu" className="btn btn-primary" style={{ padding: '12px 32px' }}>Browse Menu</Link>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="container">
        <h1 style={{ fontFamily: 'Playfair Display', fontSize: '2rem', fontWeight: 800, marginBottom: 32 }}>
          Your Cart 🛒
        </h1>
        <div style={styles.layout}>
          {/* Cart items */}
          <div style={{ flex: 1 }}>
            {cart.map(item => (
              <div key={item.id} className="card" style={styles.item}>
                <img src={item.pizza.image} alt={item.pizza.name} style={styles.itemImg} />
                <div style={{ flex: 1 }}>
                  <h3 style={styles.itemName}>{item.pizza.name}</h3>
                  <p style={{ color: '#6c757d', fontSize: '0.85rem' }}>
                    {item.size} · {item.crust}
                    {item.toppings?.length > 0 && ` · ${item.toppings.join(', ')}`}
                  </p>
                  {item.specialInstructions && (
                    <p style={{ color: '#f4a261', fontSize: '0.8rem', marginTop: 4 }}> {item.specialInstructions}</p>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 12 }}>
                    {/* Quantity */}
                    <div style={styles.qty}>
                      <button style={styles.qtyBtn} onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                      <span style={{ fontWeight: 700, minWidth: 20, textAlign: 'center' }}>{item.quantity}</span>
                      <button style={styles.qtyBtn} onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                    </div>
                    <span style={{ fontWeight: 700, color: '#e63946' }}>${(item.unitPrice * item.quantity).toFixed(2)}</span>
                    <button onClick={() => removeFromCart(item.id)} style={styles.removeBtn}>🗑 Remove</button>
                  </div>
                </div>
              </div>
            ))}
            <button onClick={clearCart} style={styles.clearBtn}>🗑 Clear Cart</button>
          </div>

          {/* Summary */}
          <div className="card" style={styles.summary}>
            <h3 style={styles.summaryTitle}>Order Summary</h3>
            <div style={styles.row}><span>Subtotal</span><span>${cartTotal.toFixed(2)}</span></div>
            <div style={styles.row}><span>Delivery Fee</span><span>${deliveryFee.toFixed(2)}</span></div>
            <div style={styles.row}><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
            <div style={{ borderTop: '2px solid #e9ecef', margin: '12px 0' }} />
            <div style={{ ...styles.row, fontWeight: 800, fontSize: '1.15rem' }}>
              <span>Total</span><span style={{ color: '#e63946' }}>${total.toFixed(2)}</span>
            </div>
            <button className="btn btn-primary" onClick={handleCheckout} style={{ width: '100%', justifyContent: 'center', marginTop: 16, padding: '14px' }}>
              Proceed to Checkout →
            </button>
            <Link to="/menu" style={{ display: 'block', textAlign: 'center', marginTop: 12, color: '#6c757d', fontSize: '0.9rem' }}>
              + Add More Items
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  layout:   { display: 'flex', gap: 32, flexWrap: 'wrap', alignItems: 'flex-start' },
  item:     { display: 'flex', gap: 16, padding: 16, marginBottom: 16 },
  itemImg:  { width: 90, height: 80, borderRadius: 10, objectFit: 'cover' },
  itemName: { fontWeight: 700, fontSize: '1rem', marginBottom: 4 },
  qty:      { display: 'flex', alignItems: 'center', gap: 10, background: '#f8f9fa', borderRadius: 50, padding: '6px 14px' },
  qtyBtn:   { background: '#e63946', color: '#fff', border: 'none', borderRadius: '50%', width: 24, height: 24, fontWeight: 700, fontSize: '1rem' },
  removeBtn:{ background: 'none', border: 'none', color: '#e63946', fontSize: '0.85rem', fontWeight: 500 },
  clearBtn: { background: 'none', border: '1px solid #e63946', color: '#e63946', padding: '8px 20px', borderRadius: 50, fontWeight: 500, marginTop: 8 },
  summary:  { width: 320, padding: 24, position: 'sticky', top: 90 },
  summaryTitle: { fontFamily: 'Playfair Display', fontSize: '1.3rem', fontWeight: 700, marginBottom: 20 },
  row:      { display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.95rem' },
};
