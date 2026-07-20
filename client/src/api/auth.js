import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Automatically send JWT with every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Authentication
export const loginUser = (data) => API.post("/auth/login", data);
export const signupUser = (data) => API.post("/auth/signup", data);

// Profile
export const getProfile = () => API.get("/auth/profile");

export const blogService = {
  create: (data) => api.post("/blogs", data),
};

export const updateProfile = (data) =>
  API.put("/auth/profile", data);