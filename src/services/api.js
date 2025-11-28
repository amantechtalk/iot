import axios from "axios";
import { API_BASE } from "../config";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log("API Request:", config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error("Request Error:", error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error("API Error:", error.response?.status, error.message);
    return Promise.reject(error);
  }
);

// API endpoints
export const getReadings = (deviceId, limit = 200) => {
  return api
    .get("/api/readings.php", {
      params: { deviceId, limit },
    })
    .then((r) => r.data);
};

export const getAlerts = (deviceId, limit = 100) => {
  return api
    .get("/api/alerts.php", {
      params: { deviceId, limit },
    })
    .then((r) => r.data);
};

export const getDeviceInfo = (deviceId) => {
  return api
    .get("/api/device.php", {
      params: { deviceId },
    })
    .then((r) => r.data);
};

export const updateDeviceConfig = (deviceId, config) => {
  return api
    .put("/api/device-config.php", {
      deviceId,
      config,
    })
    .then((r) => r.data);
};

export default api;
