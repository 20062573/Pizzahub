import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Layout
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Customer pages
import Home         from './pages/Home';
import Menu         from './pages/Menu';
import Customize    from './pages/Customize';
import Cart         from './pages/Cart';
import Checkout     from './pages/Checkout';
import Login        from './pages/Login';
import Register     from './pages/Register';
import OrderHistory from './pages/OrderHistory';

// Admin pages
import AdminLayout   from './pages/admin/AdminLayout';
import Dashboard     from './pages/admin/Dashboard';
import ManageMenu    from './pages/admin/ManageMenu';
import ManageOrders  from './pages/admin/ManageOrders';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              style: { fontFamily: 'DM Sans, sans-serif' },
              success: { iconTheme: { primary: '#e63946', secondary: '#fff' } },
            }}
          />

          <Routes>
            {/* Customer-facing routes */}
            <Route element={<><Navbar /><main style={{ minHeight: '80vh' }} /></>}>
              {/* These routes get the Navbar */}
            </Route>

            {/* Admin routes (different layout) */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index         element={<Dashboard />} />
              <Route path="menu"   element={<ManageMenu />} />
              <Route path="orders" element={<ManageOrders />} />
            </Route>

            {/* Main routes with Navbar */}
            <Route
              path="/*"
              element={
                <>
                  <Navbar />
                  <Routes>
                    <Route path="/"              element={<Home />} />
                    <Route path="/menu"          element={<Menu />} />
                    <Route path="/customize/:id" element={<Customize />} />
                    <Route path="/cart"          element={<Cart />} />
                    <Route path="/login"         element={<Login />} />
                    <Route path="/register"      element={<Register />} />
                    <Route path="/checkout"      element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
                    <Route path="/orders"        element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />
                    <Route path="/orders/:id"    element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />
                    <Route path="*"              element={
                      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
                        <div style={{ fontSize: '5rem' }}>🍕</div>
                        <h2 style={{ fontFamily: 'Playfair Display', fontSize: '2rem' }}>Page Not Found</h2>
                        <p style={{ color: '#6c757d', margin: '12px 0 24px' }}>Looks like this page took a pizza vacation!</p>
                        <a href="/" className="btn btn-primary">Go Home</a>
                      </div>
                    } />
                  </Routes>
                </>
              }
            />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
