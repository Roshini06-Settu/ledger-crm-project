import api from "../api/axiosConfig";

export const contactService = {
  async getAll(search = "") {
    const { data } = await api.get("/contacts", { params: search ? { search } : {} });
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/contacts/${id}`);
    return data;
  },
  async create(contact) {
    const { data } = await api.post("/contacts", contact);
    return data;
  },
  async update(id, contact) {
    const { data } = await api.put(`/contacts/${id}`, contact);
    return data;
  },
  async remove(id) {
    await api.delete(`/contacts/${id}`);
  },
};
