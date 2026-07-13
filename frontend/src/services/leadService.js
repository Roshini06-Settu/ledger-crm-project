import api from "../api/axiosConfig";

export const leadService = {
  async getAll() {
    const { data } = await api.get("/leads");
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/leads/${id}`);
    return data;
  },
  async create(lead) {
    const { data } = await api.post("/leads", lead);
    return data;
  },
  async update(id, lead) {
    const { data } = await api.put(`/leads/${id}`, lead);
    return data;
  },
  async remove(id) {
    await api.delete(`/leads/${id}`);
  },
};
