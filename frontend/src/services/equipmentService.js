import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

// Attach JWT token to API requests
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Handle expired login sessions
api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (
      error.response?.status === 401 &&
      error.config?.url !== "/auth/login"
    ) {
      window.dispatchEvent(new Event("auth:expired"));
    }

    return Promise.reject(error);
  }
);

// Login
export const login = (data) => {
  return api.post("/auth/login", data);
};

// Get equipment
export const getEquipment = () => {
  return api.get("/equipment");
};

// Add equipment
export const addEquipment = (data) => {
  return api.post("/equipment", data);
};

// Update equipment
export const updateEquipment = (id, data) => {
  return api.put(`/equipment/${id}`, data);
};

// Delete equipment
export const deleteEquipment = (id) => {
  return api.delete(`/equipment/${id}`);
};