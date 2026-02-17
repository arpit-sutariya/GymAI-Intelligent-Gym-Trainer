import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

// Attach access token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = localStorage.getItem("refresh_token");
        const { data } = await axios.post(`${API_BASE}/auth/refresh`, {}, {
          headers: { Authorization: `Bearer ${refreshToken}` },
        });
        localStorage.setItem("access_token", data.access_token);
        original.headers.Authorization = `Bearer ${data.access_token}`;
        return api(original);
      } catch {
        localStorage.clear();
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authService = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  logout: () => api.delete("/auth/logout"),
  me: () => api.get("/auth/me"),
};

// ─── Workouts ─────────────────────────────────────────────────────────────────
export const workoutService = {
  createSession: (data) => api.post("/workouts/sessions", data),
  getSessions: (params) => api.get("/workouts/sessions", { params }),
  getSession: (id) => api.get(`/workouts/sessions/${id}`),
  deleteSession: (id) => api.delete(`/workouts/sessions/${id}`),
  addSet: (sessionId, data) => api.post(`/workouts/sessions/${sessionId}/sets`, data),
  getStats: (params) => api.get("/workouts/stats", { params }),
};

// ─── User ─────────────────────────────────────────────────────────────────────
export const userService = {
  getProfile: () => api.get("/user/profile"),
  updateProfile: (data) => api.put("/user/profile", data),
  changePassword: (data) => api.put("/user/profile/password", data),
  deleteAccount: () => api.delete("/user/profile"),
};

export default api;
