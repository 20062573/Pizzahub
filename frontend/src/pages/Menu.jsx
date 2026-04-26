import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PizzaCard from '../components/PizzaCard';
import { pizzaAPI } from '../services/api';

const CATEGORIES = ['All', 'Veg', 'Non-Veg', 'Vegan', 'Special'];

export default function Menu() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [pizzas,   setPizzas]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');

  useEffect(() => {
    setLoading(true);
    const params = { available: true };
    if (category !== 'All') params.category = category;
    if (search)             params.search    = search;

    pizzaAPI.getAll(params)
      .then(({ data }) => setPizzas(data.pizzas))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [category, search]);

  return (
    <div className="section">
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: 36, textAlign: 'center' }}>
          <h1 style={{ fontFamily: 'Playfair Display', fontSize: '2.2rem', fontWeight: 800 }}>
            Our Menu 🍕
          </h1>
          <p style={{ color: '#6c757d', marginTop: 8 }}>
            Handcrafted pizzas made fresh to order
          </p>
        </div>

        {/* Search */}
        <div style={styles.searchBar}>
          <span style={{ fontSize: '1.2rem' }}>🔍</span>
          <input
            type="text"
            placeholder="Search pizzas..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={styles.searchInput}
          />
          {search && (
            <button onClick={() => setSearch('')} style={styles.clearBtn}>✕</button>
          )}
        </div>

        {/* Category Filters */}
        <div style={styles.filters}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                ...styles.filterBtn,
                ...(category === cat ? styles.filterActive : {}),
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results count */}
        {!loading && (
          <p style={{ color: '#6c757d', marginBottom: 20, fontSize: '0.9rem' }}>
            Showing {pizzas.length} pizza{pizzas.length !== 1 ? 's' : ''}
            {category !== 'All' ? ` in ${category}` : ''}
            {search ? ` for "${search}"` : ''}
          </p>
        )}

        {/* Grid */}
        {loading ? (
          <div className="spinner" />
        ) : pizzas.length === 0 ? (
          <div style={styles.empty}>
            <span style={{ fontSize: '3rem' }}>😔</span>
            <p>No pizzas found. Try a different filter!</p>
          </div>
        ) : (
          <div style={styles.grid}>
            {pizzas.map(pizza => <PizzaCard key={pizza._id} pizza={pizza} />)}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  searchBar: {
    display: 'flex', alignItems: 'center', gap: 10,
    background: '#fff', borderRadius: 50, padding: '10px 20px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)', marginBottom: 24,
    border: '2px solid transparent',
  },
  searchInput: {
    flex: 1, border: 'none', outline: 'none',
    fontSize: '0.95rem', background: 'transparent',
  },
  clearBtn: { background: 'none', border: 'none', color: '#aaa', fontSize: '1rem' },
  filters: { display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 28 },
  filterBtn: {
    padding: '8px 20px', borderRadius: 50, border: '2px solid #e9ecef',
    background: '#fff', fontWeight: 500, fontSize: '0.9rem', transition: 'all 0.2s',
  },
  filterActive: { background: '#e63946', color: '#fff', border: '2px solid #e63946' },
  grid:  { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 24 },
  empty: { textAlign: 'center', padding: 60, color: '#6c757d' },
};
