import axios from 'axios';

const API_BASE = 'http://192.168.1.208:3001/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

export const todoApi = {
  getAll: () => api.get('/todos').then(r => r.data),
  getById: (id) => api.get(`/todos/${id}`).then(r => r.data),
  create: (data) => api.post('/todos', data).then(r => r.data),
  update: (id, data) => api.put(`/todos/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/todos/${id}`).then(r => r.data),
};

export default api;
