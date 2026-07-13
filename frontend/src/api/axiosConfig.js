import axios from "axios";

// Central Axios instance. All frontend API calls go through this so we have
// exactly one place that attaches auth tokens and handles auth failures.
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// REQUEST MIDDLEWARE: attach the JWT to every outgoing request automatically,
// so individual components never have to think about auth headers.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("crm_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// RESPONSE MIDDLEWARE: if the backend ever says 401 (expired/invalid token),
// clear local auth state and bounce to login - centrally, once, instead of
// repeating this check in every component that calls the API.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("crm_token");
      localStorage.removeItem("crm_user");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
