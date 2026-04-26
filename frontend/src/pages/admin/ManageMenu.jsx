import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { pizzaAPI } from '../../services/api';

const BLANK = {
  name: '', description: '', category: 'Veg', basePrice: '',
  image: '', isAvailable: true, isFeatured: false,
};

export default function ManageMenu() {
  const [pizzas,  setPizzas]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [form,    setForm]    = useState(BLANK);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const load = () => {
    pizzaAPI.getAll().then(({ data }) => setPizzas(data.pizzas)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await pizzaAPI.update(editing, form);
        toast.success('Pizza updated!');
      } else {
        await pizzaAPI.create(form);
        toast.success('Pizza added to menu!');
      }
      setForm(BLANK); setEditing(null); setShowForm(false);
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save pizza'); }
  };

  const handleEdit = (pizza) => {
    setForm({ name: pizza.name, description: pizza.description, category: pizza.category,
              basePrice: pizza.basePrice, image: pizza.image, isAvailable: pizza.isAvailable, isFeatured: pizza.isFeatured });
    setEditing(pizza._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this pizza?')) return;
    try {
      await pizzaAPI.delete(id);
      toast.success('Pizza removed!');
      load();
    } catch (err) { toast.error('Delete failed'); }
  };

  const toggleAvail = async (pizza) => {
    await pizzaAPI.update(pizza._id, { isAvailable: !pizza.isAvailable });
    load();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'Playfair Display', fontSize: '1.8rem', fontWeight: 800 }}>Manage Menu 🍕</h1>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-primary" onClick={() => { setForm(BLANK); setEditing(null); setShowForm(s => !s); }}>
            {showForm ? '✕ Cancel' : '+ Add Pizza'}
          </button>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="card" style={{ padding: 28, marginBottom: 28 }}>
          <h3 style={{ fontFamily: 'Playfair Display', fontWeight: 700, marginBottom: 20 }}>
            {editing ? 'Edit Pizza' : 'Add New Pizza'}
          </h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label>Pizza Name *</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required placeholder="e.g. Margherita" />
              </div>
              <div className="form-group">
                <label>Category *</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                  {['Veg', 'Non-Veg', 'Vegan', 'Special'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Base Price ($) *</label>
                <input type="number" step="0.01" value={form.basePrice} onChange={e => setForm({...form, basePrice: parseFloat(e.target.value)})} required placeholder="9.99" />
              </div>
              <div className="form-group">
                <label>Image URL</label>
                <input value={form.image} onChange={e => setForm({...form, image: e.target.value})} placeholder="https://..." />
              </div>
            </div>
            <div className="form-group">
              <label>Description *</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} required rows={2} placeholder="Describe this pizza..." />
            </div>
            <div style={{ display: 'flex', gap: 20, marginBottom: 16 }}>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center', cursor: 'pointer' }}>
                <input type="checkbox" checked={form.isAvailable} onChange={e => setForm({...form, isAvailable: e.target.checked})} />
                Available on Menu
              </label>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center', cursor: 'pointer' }}>
                <input type="checkbox" checked={form.isFeatured} onChange={e => setForm({...form, isFeatured: e.target.checked})} />
                Featured Pizza
              </label>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" className="btn btn-primary">{editing ? '💾 Update Pizza' : '+ Add Pizza'}</button>
              <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      {loading ? <div className="spinner" /> : (
        <div className="card" style={{ overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8f9fa' }}>
                {['Pizza', 'Category', 'Price', 'Status', 'Featured', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '12px 14px', textAlign: 'left', fontSize: '0.85rem', color: '#6c757d', fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pizzas.map(pizza => (
                <tr key={pizza._id} style={{ borderBottom: '1px solid #f5f5f5' }}>
                  <td style={{ padding: '12px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img src={pizza.image} alt={pizza.name} style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }} />
                      <div>
                        <strong style={{ fontSize: '0.9rem' }}>{pizza.name}</strong>
                        <p style={{ color: '#aaa', fontSize: '0.75rem', maxWidth: 180, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{pizza.description}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 14px' }}><span className={`badge badge-${pizza.category.toLowerCase().replace('-','')}`}>{pizza.category}</span></td>
                  <td style={{ padding: '12px 14px', fontWeight: 700 }}>${pizza.basePrice.toFixed(2)}</td>
                  <td style={{ padding: '12px 14px' }}>
                    <button onClick={() => toggleAvail(pizza)}
                      style={{ padding: '4px 12px', borderRadius: 50, border: 'none', fontWeight: 600, fontSize: '0.8rem',
                               background: pizza.isAvailable ? '#d4edda' : '#f8d7da',
                               color: pizza.isAvailable ? '#155724' : '#721c24', cursor: 'pointer' }}>
                      {pizza.isAvailable ? '● Available' : '○ Hidden'}
                    </button>
                  </td>
                  <td style={{ padding: '12px 14px' }}>{pizza.isFeatured ? '⭐' : '—'}</td>
                  <td style={{ padding: '12px 14px' }}>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-outline" style={{ padding: '5px 12px', fontSize: '0.8rem' }} onClick={() => handleEdit(pizza)}>Edit</button>
                      <button onClick={() => handleDelete(pizza._id)}
                        style={{ padding: '5px 12px', fontSize: '0.8rem', border: '1px solid #e63946', color: '#e63946', background: 'none', borderRadius: 50, cursor: 'pointer' }}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
