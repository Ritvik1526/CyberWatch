
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach the login token to API requests
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("cyberwatch_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired or invalid authentication
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("cyberwatch_token");
      localStorage.removeItem("cyberwatch_user");
    }

    return Promise.reject(error);
  }
);

export default API;
