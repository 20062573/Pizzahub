import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form,    setForm]    = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome to PizzaHub 🍕');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div className="card" style={styles.card}>
        <div style={styles.logo}>🍕 PizzaHub</div>
        <h1 style={styles.title}>Create an account</h1>
        <p style={styles.sub}>Join thousands of pizza lovers!</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="John Doe" required />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="you@example.com" required />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+1 (555) 000-0000" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="Min 6 characters" required />
          </div>
          <button type="submit" className="btn btn-primary" style={styles.submitBtn} disabled={loading}>
            {loading ? 'Creating account...' : '🎉 Create Account'}
          </button>
        </form>

        <p style={styles.footer}>
          Already have an account? <Link to="/login" style={styles.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page:      { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', padding: 20 },
  card:      { width: '100%', maxWidth: 440, padding: '40px 36px' },
  logo:      { textAlign: 'center', fontSize: '1.8rem', fontFamily: 'Playfair Display', fontWeight: 800, color: '#e63946', marginBottom: 20 },
  title:     { fontFamily: 'Playfair Display', fontSize: '1.6rem', fontWeight: 700, textAlign: 'center' },
  sub:       { color: '#6c757d', textAlign: 'center', marginBottom: 28, marginTop: 6 },
  submitBtn: { width: '100%', justifyContent: 'center', padding: '13px', marginTop: 4 },
  footer:    { textAlign: 'center', marginTop: 20, color: '#6c757d', fontSize: '0.9rem' },
  link:      { color: '#e63946', fontWeight: 600 },
};
