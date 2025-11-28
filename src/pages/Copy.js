import React, { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";
import MetricCard from "../components/MetricCard";
import ChartCard from "../components/ChartCard";
import AccelerometerChart from "../components/AccelerometerChart";
import AlertList from "../components/AlertList";
import { DEVICE_CONFIG, HEALTH_THRESHOLDS } from "../config";

// Simulate real-time data generation
const generateReading = (prevReading, index) => {
  const baseValues = {
    heartRate: 65,
    spo2: 97,
    temperature: 35.5,
    accelX: 0,
    accelY: 0,
    accelZ: 9.8,
  };

  const variation = {
    heartRate: 8,
    spo2: 2,
    temperature: 5,
    accelX: 2,
    accelY: 2,
    accelZ: 1,
  };

  return {
    timestamp: new Date().getTime() - (99 - index) * 1000,
    heartRate: Math.max(
      40,
      Math.min(
        120,
        baseValues.heartRate + (Math.random() - 0.5) * variation.heartRate
      )
    ),
    spo2: Math.max(
      90,
      Math.min(100, baseValues.spo2 + (Math.random() - 0.5) * variation.spo2)
    ),
    temperature: Math.max(
      20,
      Math.min(
        41,
        baseValues.temperature + (Math.random() - 0.5) * variation.temperature
      )
    ),
    accelX: baseValues.accelX + (Math.random() - 0.5) * variation.accelX,
    accelY: baseValues.accelY + (Math.random() - 0.5) * variation.accelY,
    accelZ: baseValues.accelZ + (Math.random() - 0.5) * variation.accelZ,
  };
};

const generateInitialData = () => {
  const data = [];
  for (let i = 0; i < DEVICE_CONFIG.dataPointsLimit; i++) {
    data.push(generateReading(null, i));
  }
  return data;
};

const Dashboard = () => {
  const [deviceId, setDeviceId] = useState(DEVICE_CONFIG.defaultDeviceId);
  const [isConnected, setIsConnected] = useState(true);
  const [readings, setReadings] = useState(generateInitialData());
  const [alerts, setAlerts] = useState([]);
  const [updateInterval, setUpdateInterval] = useState(1000);
  const intervalRef = useRef(null);

  useEffect(() => {
    // Simulate real-time data updates
    intervalRef.current = setInterval(() => {
      setReadings((prev) => {
        const newReading = generateReading(prev[prev.length - 1], 99);
        const updated = [...prev.slice(1), newReading];

        // Check for alerts based on thresholds
        if (newReading.heartRate > 100 || newReading.heartRate < 50) {
          setAlerts((prevAlerts) => [
            {
              id: Date.now(),
              type: "critical",
              title: "Abnormal Heart Rate",
              message: `Heart rate at ${newReading.heartRate.toFixed(0)} BPM`,
              time: new Date().toLocaleTimeString(),
            },
            ...prevAlerts.slice(0, 9),
          ]);

          toast.error(
            `⚠️ Abnormal Heart Rate: ${newReading.heartRate.toFixed(0)} BPM`
          );
        }

        if (newReading.spo2 < 94) {
          setAlerts((prevAlerts) => [
            {
              id: Date.now(),
              type: "warning",
              title: "Low Oxygen Level",
              message: `SpO₂ at ${newReading.spo2.toFixed(1)}%`,
              time: new Date().toLocaleTimeString(),
            },
            ...prevAlerts.slice(0, 9),
          ]);

          toast.warning(`⚠️ Low Oxygen: ${newReading.spo2.toFixed(1)}%`);
        }

        if (newReading.temperature > 37.4 || newReading.temperature < 30.5) {
          setAlerts((prevAlerts) => [
            {
              id: Date.now(),
              type: "warning",
              title: "Temperature Alert",
              message: `Temperature at ${newReading.temperature.toFixed(1)}°C`,
              time: new Date().toLocaleTimeString(),
            },
            ...prevAlerts.slice(0, 9),
          ]);

          toast.warning(
            `⚠️ Temperature Alert: ${newReading.temperature.toFixed(1)}°C`,
            { autoClose: 1000 }
          );
        }

        return updated;
      });
    }, updateInterval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [updateInterval]);

  const currentReading = readings[readings.length - 1];

  const getHeartRateStatus = (hr) => {
    const { normal, warning } = HEALTH_THRESHOLDS.heartRate;
    if (hr >= normal.min && hr <= normal.max)
      return { status: "normal", text: "Normal" };
    if (hr >= warning.min && hr <= warning.max)
      return { status: "warning", text: "Elevated" };
    return { status: "critical", text: "Critical" };
  };

  const getSpo2Status = (spo2) => {
    const { normal, warning } = HEALTH_THRESHOLDS.spo2;
    if (spo2 >= normal.min) return { status: "normal", text: "Normal" };
    if (spo2 >= warning.min) return { status: "warning", text: "Low" };
    return { status: "critical", text: "Critical" };
  };

  const getTempStatus = (temp) => {
    const { normal } = HEALTH_THRESHOLDS.temperature;
    if (temp >= normal.min && temp <= normal.max)
      return { status: "normal", text: "Normal" };
    if (temp > normal.max) return { status: "warning", text: "High" };
    return { status: "warning", text: "Low" };
  };

  const hrStatus = getHeartRateStatus(currentReading.heartRate);
  const spo2Status = getSpo2Status(currentReading.spo2);
  const tempStatus = getTempStatus(currentReading.temperature);

  const handleReset = () => {
    setReadings(generateInitialData());
    setAlerts([]);
    toast.info("Data reset successfully");
  };

  return (
    <div className="dashboard-container">
      <div className="header">
        <h1>🐄 IoT Collar Dashboard</h1>
        <p>Real-time monitoring of cow health metrics</p>
      </div>

      <div className="controls">
        <div className="controls-grid">
          <div className="form-group">
            <label htmlFor="deviceId">Device ID</label>
            <input
              type="text"
              id="deviceId"
              value={deviceId}
              onChange={(e) => setDeviceId(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="updateInterval">Update Interval</label>
            <select
              id="updateInterval"
              value={updateInterval}
              onChange={(e) => setUpdateInterval(Number(e.target.value))}
            >
              <option value="500">500ms (2 Hz)</option>
              <option value="1000">1 second</option>
              <option value="2000">2 seconds</option>
              <option value="5000">5 seconds</option>
            </select>
          </div>
          <div className="form-group">
            <label>&nbsp;</label>
            <button className="btn btn-primary" onClick={handleReset}>
              Reset Data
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
            Last update:{" "}
            {new Date(currentReading.timestamp).toLocaleTimeString()}
          </span>
        </div>
      </div>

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
          value={Math.sqrt(
            currentReading.accelX ** 2 +
              currentReading.accelY ** 2 +
              currentReading.accelZ ** 2
          ).toFixed(1)}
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
        domain={[36, 41]}
      />

      <AccelerometerChart data={readings} />

      <div className="alerts-section">
        <h3 className="chart-title">Recent Alerts</h3>
        <AlertList alerts={alerts} />
      </div>
    </div>
  );
};

export default Dashboard;
