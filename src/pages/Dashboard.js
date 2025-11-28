import React, { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import MetricCard from "../components/MetricCard";
import ChartCard from "../components/ChartCard";
import AccelerometerChart from "../components/AccelerometerChart";
import AlertList from "../components/AlertList";
import { DEVICE_CONFIG, HEALTH_THRESHOLDS } from "../config";

// ✅ IMPORT SERVICES FOR REAL-TIME DATA
import { getReadings, getAlerts } from "../services/api";
import { connectSSE } from "../services/sse";

const Dashboard = () => {
  const [deviceId, setDeviceId] = useState(DEVICE_CONFIG.defaultDeviceId);
  const [lastReadingId, setlastReadingId] = useState(
    DEVICE_CONFIG.lastReadingId
  );
  const [lastAlertId, setlastAlertId] = useState(DEVICE_CONFIG.lastAlertId);
  const [isConnected, setIsConnected] = useState(false);
  const [readings, setReadings] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const sseRef = useRef(null);

  const lastReadingIdRef = useRef(lastReadingId);

  // put near top of your Dashboard component
  const api = "/api/getDevices.php";
  const [list, setList] = useState([]);
  const [devicesLoading, setDevicesLoading] = useState(true);
  const [devicesError, setDevicesError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function loadDevices() {
      setDevicesLoading(true);
      setDevicesError(null);
      console.log("[devices] fetching", api);
      try {
        const res = await fetch(api, { method: "GET", credentials: "omit" });
        if (!res.ok) {
          const text = await res.text().catch(() => "");
          throw new Error(
            `HTTP ${res.status} ${res.statusText} ${text ? "- " + text : ""}`
          );
        }
        const data = await res.json();
        console.log("[devices] response", data);
        if (!Array.isArray(data))
          throw new Error("Invalid response shape (expected array)");
        if (!cancelled) {
          setList(data);
          // pick a sensible default device if none selected
          if (!deviceId && data.length > 0) {
            setDeviceId(data[0].device_id);
          }
        }
      } catch (err) {
        console.error("[devices] failed", err);
        if (!cancelled) {
          setList([]);
          setDevicesError(err.message || "Failed to load devices");
        }
      } finally {
        if (!cancelled) setDevicesLoading(false);
      }
    }

    loadDevices();
    return () => {
      cancelled = true;
    };
    // run on mount and when api changes (not on deviceId)
  }, [api]);

  // keep ref in sync when state changes elsewhere
  useEffect(() => {
    lastReadingIdRef.current = lastReadingId;
  }, [lastReadingId]);

  // Now when you want to set it immediately for SSE/handlers:
  const updateLastReadingId = (newId) => {
    // update ref synchronously for immediate use by callbacks
    lastReadingIdRef.current = newId;

    // update React state for UI
    setlastReadingId(newId);
  };

  // use it:

  // ✅ LOAD INITIAL DATA FROM BACKEND ON COMPONENT MOUNT
  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoading(true);
      try {
        console.log("Loading initial data for device:", deviceId);

        // Fetch last 100 readings from backend
        const readingsData = (await getReadings(deviceId, 100)).reverse();
        console.log("Readings loaded:", readingsData);

        // Fetch last 50 alerts from backend
        const alertsData = (await getAlerts(deviceId, 1)).reverse();
        console.log("Alerts loaded:", alertsData.length);

        // Set state with backend data
        setReadings(readingsData);
        setAlerts(alertsData);

        updateLastReadingId(readingsData[readingsData.length - 4].id);
        console.log("reading id", lastReadingIdRef.current);

        toast.success("Data loaded successfully");
        setIsLoading(false);
      } catch (error) {
        console.error("Error loading initial data:", error);
        toast.error("Failed to load data from backend");

        // Fallback: Use empty array or generate sample data
        setReadings([]);
        setAlerts([]);
        setIsLoading(true);
      } finally {
        console.log("2", "amn");
      }
    };

    loadInitialData();
  }, [deviceId]);

  // ✅ CONNECT TO REAL-TIME SSE STREAM
  useEffect(() => {
    console.log("Connecting to SSE stream for device:", deviceId);
    if (isLoading) {
      console.log("[SSE DEBUG] still loading… SSE will start after load.");
      return; // ⬅️ The correct non-blocking way
    }

    console.log("[SSE DEBUG] Starting SSE now");

    // Connect to Server-Sent Events
    // sseRef.current = connectSSE((eventType, payload) => {

    sseRef.current = connectSSE(
      deviceId,
      lastReadingIdRef.current,
      lastAlertId,
      (eventType, payload) => {
        console.log("SSE Event received:", payload);
        // console.log("reading id", lastReadingId);
        // Handle 'reading' events (new sensor data)
        if (eventType === "reading") {
          // Check if reading is for current device
          if (payload.device_id === deviceId) {
            setReadings((prev) => {
              // Add new reading and remove oldest (maintain 100 points)
              const updated = [...prev.slice(1), payload];
              return updated;
            });

            setIsConnected(true);

            // Check thresholds and generate local alerts
            checkHealthThresholds(payload);
          }
        }

        // Handle 'alert' events (backend-generated alerts)
        else if (eventType === "alert") {
          // Check if alert is for current device
          if (payload.device_id === deviceId) {
            setAlerts((prev) => {
              // Add new alert at beginning, keep max 10
              return [payload, ...prev.slice(0, 2)];
            });

            // Show toast notification
            const severity =
              payload.severity === "critical" ? "error" : "warning";
            toast[severity](`⚠️ ${payload.message}`);
          }
        }
        //console.log("Readings loaded:", readings);
      }
    );

    // Cleanup: close SSE connection on unmount or device change
    return () => {
      console.log("Cleaning up SSE connection");
      if (sseRef.current && sseRef.current.close) {
        sseRef.current.close();
        setIsConnected(false);
      }
    };
  }, [deviceId, isLoading]);

  useEffect(() => {
    //console.log("readings changed — length:", readings.length);
    // optionally log the newest reading
    if (readings.length);
    setlastAlertId(2);
    //console.log("latest reading:", readings[readings.length - 1]);
  }, [readings]);

  // ✅ HEALTH THRESHOLD CHECKING (Client-side validation)
  const checkHealthThresholds = (reading) => {
    // Heart rate check
    if (reading.heartRate > 100 || reading.heartRate < 50) {
      const severity =
        reading.heartRate > 120 || reading.heartRate < 40
          ? "critical"
          : "warning";

      setAlerts((prevAlerts) => [
        {
          id: Date.now(),
          type: severity,
          title: "Abnormal Heart Rate",
          message: `Heart rate at ${reading.heartRate.toFixed(0)} BPM`,
          time: new Date().toLocaleTimeString(),
        },
        ...prevAlerts.slice(0, 9),
      ]);

      toast.error(
        `⚠️ Abnormal Heart Rate: ${reading.heartRate.toFixed(0)} BPM`
      );
    }

    // SpO2 check
    if (reading.spo2 < 94) {
      const severity = reading.spo2 < 90 ? "critical" : "warning";

      setAlerts((prevAlerts) => [
        {
          id: Date.now() + 1,
          type: severity,
          title: "Low Oxygen Level",
          message: `SpO₂ at ${reading.spo2.toFixed(1)}%`,
          time: new Date().toLocaleTimeString(),
        },
        ...prevAlerts.slice(0, 9),
      ]);

      toast.warning(`⚠️ Low Oxygen: ${reading.spo2.toFixed(1)}%`);
    }

    // Temperature check
    if (reading.temperature > 38.9 || reading.temperature < 30.5) {
      const severity =
        reading.temperature > 40.5 || reading.temperature < 28
          ? "critical"
          : "warning";

      setAlerts((prevAlerts) => [
        {
          id: Date.now() + 2,
          type: severity,
          title: "Temperature Alert",
          message: `Temperature at ${reading.temperature.toFixed(1)}°C`,
          time: new Date().toLocaleTimeString(),
        },
        ...prevAlerts.slice(0, 9),
      ]);

      toast.warning(
        `⚠️ Temperature Alert: ${reading.temperature.toFixed(1)}°C`
      );
    }
  };

  // Get current reading (last in array)
  const currentReading =
    readings.length > 0 ? readings[readings.length - 1] : null;

  // Status determination functions
  const getHeartRateStatus = (hr) => {
    if (!hr) return { status: "normal", text: "No Data" };
    const { normal, warning } = HEALTH_THRESHOLDS.heartRate;
    if (hr >= normal.min && hr <= normal.max)
      return { status: "normal", text: "Normal" };
    if (hr >= warning.min && hr <= warning.max)
      return { status: "warning", text: "Elevated" };
    return { status: "critical", text: "Critical" };
  };

  const getSpo2Status = (spo2) => {
    if (!spo2) return { status: "normal", text: "No Data" };
    const { normal, warning } = HEALTH_THRESHOLDS.spo2;
    if (spo2 >= normal.min) return { status: "normal", text: "Normal" };
    if (spo2 >= warning.min) return { status: "warning", text: "Low" };
    return { status: "critical", text: "Critical" };
  };

  const getTempStatus = (temp) => {
    if (!temp) return { status: "normal", text: "No Data" };
    const { normal } = HEALTH_THRESHOLDS.temperature;
    if (temp >= normal.min && temp <= normal.max)
      return { status: "normal", text: "Normal" };
    if (temp > normal.max) return { status: "warning", text: "High" };
    return { status: "warning", text: "Low" };
  };

  // Calculate activity magnitude from accelerometer
  const getActivityMagnitude = (reading) => {
    if (!reading || !reading.accelX) return 0;
    return Math.sqrt(
      reading.accelX ** 2 + reading.accelY ** 2 + reading.accelZ ** 2
    );
  };

  // Get status for current reading
  const hrStatus = currentReading
    ? getHeartRateStatus(currentReading.heartRate)
    : { status: "normal", text: "Loading..." };
  const spo2Status = currentReading
    ? getSpo2Status(currentReading.spo2)
    : { status: "normal", text: "Loading..." };
  const tempStatus = currentReading
    ? getTempStatus(currentReading.temperature)
    : { status: "normal", text: "Loading..." };

  // Handle manual data refresh
  const handleRefresh = async () => {
    try {
      toast.info("Refreshing data...");
      const readingsData = await getReadings(deviceId, 100);
      const alertsData = await getAlerts(deviceId, 50);
      setReadings(readingsData);
      setAlerts(alertsData);
      toast.success("Data refreshed successfully");
    } catch (error) {
      console.error("Refresh error:", error);
      toast.error("Failed to refresh data");
    }
  };

  return (
    <div className="dashboard-container">
      <div className="header1">
        <h1>🐄 IoT Collar Dashboard</h1>
        <p className="flex justify-center">
          Real-time monitoring of cow health metrics
        </p>
      </div>

      <div className="controls">
        <div className="controls-grid">
          <div className="form-group">
            <label htmlFor="deviceId">Device ID</label>

            <select
              id="deviceId"
              value={deviceId}
              onChange={(e) => setDeviceId(e.target.value)}
              style={{ width: "100%", padding: 8 }}
            >
              <option value="">Select Device</option>
              {list.map((d, i) => (
                <option key={i} value={d.device_id}>
                  {d.device_id} — user {d.user_id}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>&nbsp;</label>
            <button className="btn btn-primary" onClick={handleRefresh}>
              Refresh Data
            </button>
          </div>
        </div>
      </div>

      <div className="status-bar">
        <div className="status-indicator">
          <div
            className={`status-dot ${
              isConnected ? "connected" : "disconnected"
            }`}
          ></div>
          <span>
            {isConnected ? "Connected" : "Disconnected"} • {deviceId}
          </span>
        </div>
        <div>
          <span
            style={{ fontSize: "14px", color: "var(--color-text-secondary)" }}
          >
            {currentReading ? (
              <>
                Last update:{" "}
                {new Date(currentReading.timestamp).toLocaleTimeString()}
              </>
            ) : (
              "Waiting for data..."
            )}
          </span>
        </div>
      </div>

      {isLoading ? (
        <div className="no-data">Loading data from backend...</div>
      ) : !currentReading ? (
        <div className="no-data">
          No data available. Waiting for sensor readings...
        </div>
      ) : (
        <>
          <div className="metrics-grid">
            <MetricCard
              title="Heart Rate"
              value={currentReading.heartRate.toFixed(0)}
              unit="BPM"
              status={hrStatus.status}
              statusText={hrStatus.text}
            />
            <MetricCard
              title="SpO₂"
              value={currentReading.spo2.toFixed(1)}
              unit="%"
              status={spo2Status.status}
              statusText={spo2Status.text}
            />
            <MetricCard
              title="Temperature"
              value={currentReading.temperature.toFixed(1)}
              unit="°C"
              status={tempStatus.status}
              statusText={tempStatus.text}
            />
            <MetricCard
              title="Activity"
              value={getActivityMagnitude(currentReading).toFixed(1)}
              unit="m/s²"
              status="normal"
              statusText="Normal"
            />
          </div>

          <ChartCard
            title="Heart Rate (100 data points)"
            data={readings}
            dataKey="heartRate"
            color="#e63946"
            unit="BPM"
            domain={[40, 120]}
          />

          <ChartCard
            title="Blood Oxygen Level (SpO₂)"
            data={readings}
            dataKey="spo2"
            color="#06aed5"
            unit="%"
            domain={[90, 100]}
          />

          <ChartCard
            title="Body Temperature"
            data={readings}
            dataKey="temperature"
            color="#f77f00"
            unit="°C"
            domain={[20, 41]}
          />

          <AccelerometerChart data={readings} />
        </>
      )}

      <div className="alerts-section">
        <h3 className="chart-title">Recent Alerts</h3>
        <AlertList alerts={alerts} />
      </div>
    </div>
  );
};

export default Dashboard;
