import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PizzaCard from '../components/PizzaCard';
import { pizzaAPI } from '../services/api';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    pizzaAPI.getAll({ featured: true, available: true })
      .then(({ data }) => setFeatured(data.pizzas.slice(0, 3)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section style={styles.hero}>
        <div className="container" style={styles.heroInner}>
          <div style={styles.heroText} className="fade-up">
            <p style={styles.heroSub}>Fresh · Hot · Delivered Fast</p>
            <h1 style={styles.heroTitle}>
              Craving the<br />
              <span style={{ color: '#e63946' }}>Perfect Pizza?</span>
            </h1>
            <p style={styles.heroDesc}>
              Handcrafted with love, baked to perfection, and delivered to your door in 45 minutes or less.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/menu" className="btn btn-primary" style={{ fontSize: '1rem', padding: '14px 32px' }}>
                🍕 Browse Menu
              </Link>
              <Link to="/register" className="btn btn-outline" style={{ fontSize: '1rem', padding: '14px 32px' }}>
                Join Us Free
              </Link>
            </div>
          </div>
          <div style={styles.heroImg}>
            <div style={styles.pizzaEmoji}>🍕</div>
          </div>
        </div>

        {/* Stats bar */}
        <div style={styles.statsBar}>
          {[['30+', 'Pizza Varieties'], ['45 min', 'Avg Delivery'], ['4.8★', 'Customer Rating'], ['10k+', 'Happy Customers']].map(([val, label]) => (
            <div key={label} style={styles.stat}>
              <span style={styles.statVal}>{val}</span>
              <span style={styles.statLabel}>{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="container">
          <h2 style={styles.sectionTitle}>Browse by Category</h2>
          <div style={styles.categories}>
            {[
              { label: '🌿 Vegetarian', cat: 'Veg',     desc: 'Fresh veggie delights' },
              { label: '🍗 Non-Veg',    cat: 'Non-Veg', desc: 'Meaty & satisfying' },
              { label: '🌱 Vegan',       cat: 'Vegan',   desc: 'Plant-based goodness' },
              { label: '⭐ Specials',    cat: 'Special', desc: "Chef's signature picks" },
            ].map(({ label, cat, desc }) => (
              <Link to={`/menu?category=${cat}`} key={cat} style={styles.catCard}>
                <span style={styles.catLabel}>{label}</span>
                <span style={styles.catDesc}>{desc}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Pizzas */}
      <section className="section" style={{ background: '#fff', paddingTop: 20 }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
            <h2 style={styles.sectionTitle}>Featured Pizzas</h2>
            <Link to="/menu" className="btn btn-outline" style={{ padding: '8px 20px' }}>View All</Link>
          </div>
          {loading ? <div className="spinner" /> : (
            <div style={styles.grid}>
              {featured.map(pizza => <PizzaCard key={pizza._id} pizza={pizza} />)}
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="section">
        <div className="container">
          <h2 style={{ ...styles.sectionTitle, textAlign: 'center', marginBottom: 40 }}>How It Works</h2>
          <div style={styles.steps}>
            {[
              { icon: '🍕', step: '1', title: 'Choose Your Pizza', desc: 'Browse our menu and pick your favourite' },
              { icon: '✏️', step: '2', title: 'Customize It',      desc: 'Choose size, crust, and toppings your way' },
              { icon: '💳', step: '3', title: 'Pay & Order',        desc: 'Secure payment in just a few clicks' },
              { icon: '🛵', step: '4', title: 'Enjoy!',             desc: 'Hot delivery right to your door' },
            ].map(s => (
              <div key={s.step} style={styles.stepCard}>
                <div style={styles.stepIcon}>{s.icon}</div>
                <div style={styles.stepNum}>{s.step}</div>
                <h4 style={{ fontFamily: 'Playfair Display', fontWeight: 700, marginBottom: 8 }}>{s.title}</h4>
                <p style={{ color: '#6c757d', fontSize: '0.9rem' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

const styles = {
  hero:      { background: 'linear-gradient(135deg, #fff8f0 0%, #ffe8e8 100%)', padding: '60px 0 0' },
  heroInner: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 40, paddingBottom: 60 },
  heroText:  { flex: 1, maxWidth: 560 },
  heroSub:   { color: '#e63946', fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', fontSize: '0.85rem', marginBottom: 12 },
  heroTitle: { fontFamily: 'Playfair Display, serif', fontSize: 'clamp(2rem,5vw,3.2rem)', fontWeight: 800, lineHeight: 1.15, marginBottom: 18 },
  heroDesc:  { color: '#6c757d', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: 28, maxWidth: 480 },
  heroImg:   { flex: 1, display: 'flex', justifyContent: 'center' },
  pizzaEmoji:{ fontSize: 'clamp(80px, 15vw, 160px)', filter: 'drop-shadow(0 20px 40px rgba(230,57,70,0.2))', animation: 'spin 20s linear infinite' },
  statsBar:  { background: '#e63946', display: 'flex', justifyContent: 'space-around', padding: '20px 0' },
  stat:      { display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#fff' },
  statVal:   { fontSize: '1.5rem', fontWeight: 800, fontFamily: 'Playfair Display' },
  statLabel: { fontSize: '0.8rem', opacity: 0.85, marginTop: 2 },
  sectionTitle: { fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', fontWeight: 700 },
  categories:   { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 16, marginTop: 24 },
  catCard: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    padding: '28px 20px', background: '#fff', borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
    border: '2px solid transparent', transition: 'all 0.2s', gap: 6,
    cursor: 'pointer',
  },
  catLabel: { fontSize: '1.1rem', fontWeight: 700 },
  catDesc:  { fontSize: '0.85rem', color: '#6c757d' },
  grid:     { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 24 },
  steps:    { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 24 },
  stepCard: { textAlign: 'center', padding: 24, position: 'relative' },
  stepIcon: { fontSize: '2.5rem', marginBottom: 8 },
  stepNum:  {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    width: 28, height: 28, background: '#e63946', color: '#fff',
    borderRadius: '50%', fontSize: '0.85rem', fontWeight: 700,
    marginBottom: 12,
  },
};
