import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

//  Auth 
export const authAPI = {
  register:      (data)   => API.post('/auth/register', data),
  login:         (data)   => API.post('/auth/login', data),
  getMe:         ()       => API.get('/auth/me'),
  updateProfile: (data)   => API.put('/auth/profile', data),
};

//  Pizzas 
export const pizzaAPI = {
  getAll:   (params) => API.get('/pizzas', { params }),
  getById:  (id)     => API.get(`/pizzas/${id}`),
  create:   (data)   => API.post('/pizzas', data),
  update:   (id, d)  => API.put(`/pizzas/${id}`, d),
  delete:   (id)     => API.delete(`/pizzas/${id}`),
  seed:     ()       => API.get('/pizzas/seed'),
};

//  Orders 
export const orderAPI = {
  create:          (data)        => API.post('/orders', data),
  getMyOrders:     ()            => API.get('/orders/my-orders'),
  getById:         (id)          => API.get(`/orders/${id}`),
  cancel:          (id)          => API.put(`/orders/${id}/cancel`),
  getAllOrders:     (params)      => API.get('/orders', { params }),
  updateStatus:    (id, status)  => API.put(`/orders/${id}/status`, { status }),
  getDashboard:    ()            => API.get('/orders/admin/stats'),
};

//  Payments 
export const paymentAPI = {
  createIntent:  (orderId) => API.post('/payment/create-intent', { orderId }),
  confirmPayment:(orderId) => API.post('/payment/confirm', { orderId }),
};

export default API;
