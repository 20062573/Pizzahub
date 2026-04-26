import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form,    setForm]    = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form);
      toast.success(`Welcome back, ${data.user.name}! 🍕`);
      navigate(data.user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div className="card" style={styles.card}>
        <div style={styles.logo}>🍕 PizzaHub</div>
        <h1 style={styles.title}>Welcome back!</h1>
        <p style={styles.sub}>Sign in to your account</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="you@example.com" required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} placeholder="••••••••" required />
          </div>
          <button type="submit" className="btn btn-primary" style={styles.submitBtn} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p style={styles.footer}>
          Don't have an account? <Link to="/register" style={styles.link}>Sign up free</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page:      { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', padding: 20 },
  card:      { width: '100%', maxWidth: 420, padding: '40px 36px' },
  logo:      { textAlign: 'center', fontSize: '1.8rem', fontFamily: 'Playfair Display', fontWeight: 800, color: '#e63946', marginBottom: 20 },
  title:     { fontFamily: 'Playfair Display', fontSize: '1.6rem', fontWeight: 700, textAlign: 'center' },
  sub:       { color: '#6c757d', textAlign: 'center', marginBottom: 28, marginTop: 6 },
  submitBtn: { width: '100%', justifyContent: 'center', padding: '13px', marginTop: 4 },
  footer:    { textAlign: 'center', marginTop: 20, color: '#6c757d', fontSize: '0.9rem' },
  link:      { color: '#e63946', fontWeight: 600 },
};
