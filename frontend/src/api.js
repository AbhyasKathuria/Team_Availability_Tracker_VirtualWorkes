import axios from 'axios'
const api = axios.create({ baseURL: '/api' })

export const teamAPI = {
  getAll:             ()          => api.get('/members'),
  add:                (data)      => api.post('/members', data),
  updateAvailability: (id, data)  => api.patch(`/members/${id}/availability`, data),
  update:             (id, data)  => api.patch(`/members/${id}`, data),
  delete:             (id)        => api.delete(`/members/${id}`),
  getStats:           ()          => api.get('/stats'),
}
export default api
