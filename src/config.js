export const API_BASE =
  process.env.REACT_APP_API_BASE || "https://batteryfista.com";
export const SSE_URL =
  process.env.REACT_APP_SSE_URL || `${API_BASE}/sse/stream.php`;

// Device configuration
export const DEVICE_CONFIG = {
  defaultDeviceId: "collar-001",
  updateIntervals: [500, 1000, 2000, 5000],
  dataPointsLimit: 100,
  lastReadingId: 3,
  lastAlertId: 2,
};

// Health thresholds
export const HEALTH_THRESHOLDS = {
  heartRate: {
    normal: { min: 50, max: 80 },
    warning: { min: 40, max: 100 },
    critical: { min: 0, max: 150 },
  },
  spo2: {
    normal: { min: 96, max: 100 },
    warning: { min: 94, max: 96 },
    critical: { min: 0, max: 94 },
  },
  temperature: {
    normal: { min: 30.5, max: 36.5 },
    warning: { min: 36.5, max: 37.5 },
    critical: { min: 0, max: 38 },
  },
};
