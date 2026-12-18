import api from './api';

export const trainService = {
  async getTrains(params = {}) {
    const { data } = await api.get('/trains', { params });
    return data;
  },

  async getTrainById(id) {
    const { data } = await api.get(`/trains/${id}`);
    return data;
  },

  async createTrain(payload) {
    const { data } = await api.post('/trains', payload);
    return data;
  },

  async updateTrain(id, payload) {
    const { data } = await api.put(`/trains/${id}`, payload);
    return data;
  },

  async deleteTrain(id) {
    const { data } = await api.delete(`/trains/${id}`);
    return data;
  },
};
