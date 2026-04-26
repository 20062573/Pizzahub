import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { pizzaAPI } from '../services/api';
import { useCart } from '../context/CartContext';

const SIZES = [
  { key: 'small',  label: 'Small',  desc: '8"',  extra: 0 },
  { key: 'medium', label: 'Medium', desc: '10"', extra: 2 },
  { key: 'large',  label: 'Large',  desc: '12"', extra: 4 },
  { key: 'xlarge', label: 'XL',     desc: '14"', extra: 6 },
];

export default function Customize() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [pizza,    setPizza]    = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [size,     setSize]     = useState('medium');
  const [crust,    setCrust]    = useState('');
  const [toppings, setToppings] = useState([]);
  const [qty,      setQty]      = useState(1);
  const [note,     setNote]     = useState('');

  useEffect(() => {
    pizzaAPI.getById(id)
      .then(({ data }) => {
        setPizza(data.pizza);
        if (data.pizza.crustOptions?.length) setCrust(data.pizza.crustOptions[0].name);
      })
      .catch(() => { toast.error('Pizza not found!'); navigate('/menu'); })
      .finally(() => setLoading(false));
  }, [id]);

  const toggleTopping = (name) => {
    setToppings(prev =>
      prev.includes(name) ? prev.filter(t => t !== name) : [...prev, name]
    );
  };

  const calcPrice = () => {
    if (!pizza) return 0;
    const sizeExtra    = pizza.sizes[size] || 0;
    const crustExtra   = pizza.crustOptions?.find(c => c.name === crust)?.price || 0;
    const toppingExtra = toppings.reduce((acc, t) => {
      const found = pizza.availableToppings?.find(tp => tp.name === t);
      return acc + (found?.price || 0);
    }, 0);
    return parseFloat((pizza.basePrice + sizeExtra + crustExtra + toppingExtra).toFixed(2));
  };

  const handleAddToCart = () => {
    const unitPrice = calcPrice();
    addToCart({
      pizza, size, crust, toppings,
      quantity: qty, unitPrice, specialInstructions: note,
    });
    toast.success(`${pizza.name} added to cart! 🛒`);
    navigate('/cart');
  };

  if (loading) return <div className="spinner" />;
  if (!pizza)  return null;

  const unitPrice = calcPrice();

  return (
    <div className="section">
      <div className="container">
        <div style={styles.wrapper}>
          {/* Left: Image */}
          <div style={styles.imageCol}>
            <img src={pizza.image} alt={pizza.name} style={styles.image} />
            <div style={styles.pizzaInfo}>
              <h2 style={styles.pizzaName}>{pizza.name}</h2>
              <p style={{ color: '#6c757d', fontSize: '0.95rem' }}>{pizza.description}</p>
            </div>
          </div>

          {/* Right: Options */}
          <div style={styles.optionsCol}>
            <h1 style={styles.title}>Customize Your Pizza</h1>

            {/* Size */}
            <div style={styles.section}>
              <h3 style={styles.sectionHead}>Choose Size</h3>
              <div style={styles.sizeGrid}>
                {SIZES.map(s => (
                  <button
                    key={s.key}
                    onClick={() => setSize(s.key)}
                    style={{ ...styles.sizeBtn, ...(size === s.key ? styles.selected : {}) }}
                  >
                    <span style={{ fontSize: '1.4rem' }}>🍕</span>
                    <strong>{s.label}</strong>
                    <span style={{ fontSize: '0.8rem', color: '#888' }}>{s.desc}</span>
                    <span style={{ fontSize: '0.85rem', color: '#e63946' }}>
                      {s.extra > 0 ? `+$${s.extra.toFixed(2)}` : 'Base'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Crust */}
            {pizza.crustOptions?.length > 0 && (
              <div style={styles.section}>
                <h3 style={styles.sectionHead}>Choose Crust</h3>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {pizza.crustOptions.map(c => (
                    <button
                      key={c.name}
                      onClick={() => setCrust(c.name)}
                      style={{ ...styles.chipBtn, ...(crust === c.name ? styles.selected : {}) }}
                    >
                      {c.name} {c.price > 0 && `(+$${c.price.toFixed(2)})`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Toppings */}
            {pizza.availableToppings?.length > 0 && (
              <div style={styles.section}>
                <h3 style={styles.sectionHead}>Extra Toppings (optional)</h3>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {pizza.availableToppings.map(t => (
                    <button
                      key={t.name}
                      onClick={() => toggleTopping(t.name)}
                      style={{ ...styles.chipBtn, ...(toppings.includes(t.name) ? styles.selected : {}) }}
                    >
                      {toppings.includes(t.name) ? '✓ ' : '+ '}{t.name} (+${t.price.toFixed(2)})
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Special Instructions */}
            <div style={styles.section}>
              <h3 style={styles.sectionHead}>Special Instructions</h3>
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Any special requests? (e.g. extra crispy, less salt)"
                rows={2}
                style={{ ...styles.textarea }}
              />
            </div>

            {/* Quantity & Add to Cart */}
            <div style={styles.footer}>
              <div style={styles.qty}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))} style={styles.qtyBtn}>−</button>
                <span style={{ fontWeight: 700, fontSize: '1.1rem', minWidth: 28, textAlign: 'center' }}>{qty}</span>
                <button onClick={() => setQty(q => q + 1)} style={styles.qtyBtn}>+</button>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: '#6c757d', fontSize: '0.85rem' }}>Total</div>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#e63946' }}>
                  ${(unitPrice * qty).toFixed(2)}
                </div>
              </div>
              <button className="btn btn-primary" onClick={handleAddToCart} style={{ flex: 1, justifyContent: 'center' }}>
                🛒 Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper:     { display: 'flex', gap: 40, flexWrap: 'wrap' },
  imageCol:    { flex: '0 0 360px', maxWidth: 360 },
  image:       { width: '100%', height: 280, objectFit: 'cover', borderRadius: 16 },
  pizzaInfo:   { marginTop: 16 },
  pizzaName:   { fontFamily: 'Playfair Display', fontSize: '1.4rem', fontWeight: 800, marginBottom: 6 },
  optionsCol:  { flex: 1, minWidth: 300 },
  title:       { fontFamily: 'Playfair Display', fontSize: '1.8rem', fontWeight: 700, marginBottom: 24 },
  section:     { marginBottom: 24 },
  sectionHead: { fontWeight: 600, marginBottom: 12, fontSize: '1rem' },
  sizeGrid:    { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 },
  sizeBtn:     {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
    padding: '12px 8px', border: '2px solid #e9ecef', borderRadius: 12,
    background: '#fff', transition: 'all 0.2s', cursor: 'pointer',
  },
  chipBtn: {
    padding: '8px 14px', border: '2px solid #e9ecef', borderRadius: 50,
    background: '#fff', transition: 'all 0.2s', cursor: 'pointer', fontSize: '0.88rem',
  },
  selected: { border: '2px solid #e63946', background: '#fff5f5', color: '#e63946', fontWeight: 600 },
  textarea: {
    width: '100%', padding: '10px 14px', border: '2px solid #e9ecef',
    borderRadius: 10, resize: 'vertical', outline: 'none', fontSize: '0.9rem',
  },
  footer:  { display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', marginTop: 8 },
  qty:     { display: 'flex', alignItems: 'center', gap: 14, background: '#f8f9fa', borderRadius: 50, padding: '8px 16px' },
  qtyBtn:  { background: '#e63946', color: '#fff', border: 'none', borderRadius: '50%', width: 28, height: 28, fontSize: '1.1rem', fontWeight: 700 },
};
