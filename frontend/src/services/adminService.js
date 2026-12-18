import api from './api';

export const adminService = {
  async getDashboardStats() {
    const { data } = await api.get('/admin/stats');
    return data;
  },

  async getUsers() {
    const { data } = await api.get('/admin/users');
    return data;
  },

  async getAllBookings(params = {}) {
    const { data } = await api.get('/admin/bookings', { params });
    return data;
  },
};
