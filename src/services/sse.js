import { SSE_URL, API_BASE } from "../config";
import { toast } from "react-toastify";

/**
 * Connect to Server-Sent Events (SSE) stream for real-time updates
 * Falls back to polling if SSE is not available
 */
export function connectSSE(
  deviceId,
  lastReadingId = 0,
  lastAlertId = 0,
  onEvent
) {
  // Check if EventSource is supported
  if (typeof EventSource !== "undefined") {
    try {
      console.log(
        "Connecting to SSE:",
        `${SSE_URL}?deviceId=${deviceId}&lastReadingId=${lastReadingId}&lastAlertId=${lastAlertId}`
      );
      // const eventSource = new EventSource(SSE_URL);
      const eventSource = new EventSource(
        `${SSE_URL}?deviceId=${deviceId}&lastReadingId=${lastReadingId}&lastAlertId=${lastAlertId}`
      );

      eventSource.onopen = () => {
        console.log("SSE connection established");
        toast.success("Connected to real-time data stream");
      };

      eventSource.onerror = (error) => {
        console.error("SSE error:", error);
        eventSource.close();
        toast.error("Connection to data stream lost");
      };

      // Listen for alert events
      eventSource.addEventListener("alert", (event) => {
        try {
          const data = JSON.parse(event.data);
          //console.log("Received alert:", data);
          onEvent("alert", data);
        } catch (err) {
          console.error("Error parsing alert event:", err);
        }
      });

      // Listen for reading events
      eventSource.addEventListener("reading", (event) => {
        try {
          const data = JSON.parse(event.data);
          // console.log("Received reading:", data);
          console.log("last:", lastReadingId);
          onEvent("reading", data);
        } catch (err) {
          console.error("Error parsing reading event:", err);
        }
      });

      // Listen for heartbeat events (optional)
      eventSource.addEventListener("heartbeat", (event) => {
        console.log("Heartbeat received");
      });

      // Return the EventSource object for cleanup
      return eventSource;
    } catch (err) {
      console.error("Failed to initialize SSE:", err);
      toast.error("Failed to establish real-time connection");
    }
  }

  // Fallback: Polling mechanism
  console.warn("EventSource not supported, falling back to polling");
  toast.warning("Using polling mode (EventSource not supported)");

  const pollingInterval = setInterval(async () => {
    try {
      // Poll the alerts endpoint for new data
      const alertsUrl = `${API_BASE}/api/alerts.php?limit=1`;
      const response = await fetch(alertsUrl);
      const alerts = await response.json();

      if (alerts && alerts.length > 0) {
        console.log("Polled alert:", alerts[0]);
        onEvent("alert", alerts[0]);
      }
    } catch (err) {
      console.error("Polling error:", err);
    }
  }, 5000); // Poll every 5 seconds

  // Return a cleanup function that clears the interval
  return {
    close: () => {
      console.log("Stopping polling");
      clearInterval(pollingInterval);
    },
  };
}

/**
 * Simulate real-time data for demo purposes
 */
export function connectSimulatedSSE(deviceId, onEvent) {
  console.log("Starting simulated data stream for device:", deviceId);

  const interval = setInterval(() => {
    // Generate a simulated reading
    const reading = {
      device_id: deviceId,
      timestamp: new Date().toISOString(),
      heartRate: Math.floor(Math.random() * 30) + 55, // 55-85 BPM
      spo2: Math.floor(Math.random() * 5) + 95, // 95-100%
      temperature: (Math.random() * 2 + 37.5).toFixed(1), // 37.5-39.5°C
      accelX: (Math.random() * 4 - 2).toFixed(2), // -2 to 2
      accelY: (Math.random() * 4 - 2).toFixed(2),
      accelZ: (Math.random() * 2 + 8.8).toFixed(2), // 8.8-10.8
      battery: Math.floor(Math.random() * 20) + 80, // 80-100%
    };

    onEvent("reading", reading);

    // Randomly generate alerts (5% chance)
    if (Math.random() < 0.05) {
      const alertTypes = [
        {
          type: "heart_rate",
          message: "Abnormal heart rate detected",
          severity: "warning",
        },
        {
          type: "spo2",
          message: "Low oxygen level detected",
          severity: "critical",
        },
        {
          type: "temperature",
          message: "Temperature out of range",
          severity: "warning",
        },
      ];

      const randomAlert =
        alertTypes[Math.floor(Math.random() * alertTypes.length)];
      const alert = {
        device_id: deviceId,
        timestamp: new Date().toISOString(),
        ...randomAlert,
      };

      onEvent("alert", alert);
    }
  }, 1000); // Generate data every second

  return {
    close: () => {
      console.log("Stopping simulated data stream");
      clearInterval(interval);
    },
  };
}
