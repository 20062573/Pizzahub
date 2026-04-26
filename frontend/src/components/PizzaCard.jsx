import { Link } from 'react-router-dom';

const categoryBadge = { Veg: 'badge-veg', 'Non-Veg': 'badge-nonveg', Vegan: 'badge-vegan', Special: 'badge-special' };

export default function PizzaCard({ pizza }) {
  return (
    <div className="card fade-up" style={styles.card}>
      <div style={styles.imgWrap}>
        <img src={pizza.image} alt={pizza.name} style={styles.img} />
        {pizza.isFeatured && <span style={styles.featuredTag}>⭐ Featured</span>}
        <span className={`badge ${categoryBadge[pizza.category]}`} style={styles.catBadge}>
          {pizza.category}
        </span>
      </div>
      <div style={styles.body}>
        <h3 style={styles.name}>{pizza.name}</h3>
        <p style={styles.desc}>{pizza.description}</p>

        <div style={styles.footer}>
          <div>
            <span style={styles.price}>From ${pizza.basePrice.toFixed(2)}</span>
            {pizza.ratings.count > 0 && (
              <span style={styles.rating}>⭐ {pizza.ratings.average.toFixed(1)} ({pizza.ratings.count})</span>
            )}
          </div>
          <Link to={`/customize/${pizza._id}`} className="btn btn-primary" style={{ padding: '9px 20px', fontSize: '0.9rem' }}>
            Order Now
          </Link>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card:    { transition: 'transform 0.2s, box-shadow 0.2s', cursor: 'default' },
  imgWrap: { position: 'relative', height: 200, overflow: 'hidden' },
  img:     { width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' },
  featuredTag: {
    position: 'absolute', top: 10, left: 10,
    background: 'rgba(244,162,97,0.9)', color: '#fff',
    borderRadius: 50, padding: '3px 10px', fontSize: '0.78rem', fontWeight: 600,
  },
  catBadge: { position: 'absolute', top: 10, right: 10 },
  body:    { padding: '16px 18px' },
  name:    { fontFamily: 'Playfair Display, serif', fontSize: '1.15rem', fontWeight: 700, marginBottom: 6 },
  desc:    { color: '#6c757d', fontSize: '0.88rem', lineHeight: 1.5, marginBottom: 14,
             display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' },
  footer:  { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  price:   { fontWeight: 700, fontSize: '1.1rem', color: '#e63946' },
  rating:  { display: 'block', fontSize: '0.8rem', color: '#6c757d', marginTop: 2 },
};
