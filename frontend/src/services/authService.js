import api from "../api/axiosConfig";

export const authService = {
  async login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("crm_token", data.token);
    localStorage.setItem("crm_user", JSON.stringify({
      id: data.userId, fullName: data.fullName, email: data.email, role: data.role,
    }));
    return data;
  },

  async register(fullName, email, password) {
    const { data } = await api.post("/auth/register", { fullName, email, password });
    localStorage.setItem("crm_token", data.token);
    localStorage.setItem("crm_user", JSON.stringify({
      id: data.userId, fullName: data.fullName, email: data.email, role: data.role,
    }));
    return data;
  },

  logout() {
    localStorage.removeItem("crm_token");
    localStorage.removeItem("crm_user");
  },

  getCurrentUser() {
    const raw = localStorage.getItem("crm_user");
    return raw ? JSON.parse(raw) : null;
  },

  isAuthenticated() {
    return !!localStorage.getItem("crm_token");
  },
};
