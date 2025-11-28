import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const AccelerometerChart = ({ data }) => {
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  return (
    <div className="chart-card">
      <h3 className="chart-title">Accelerometer Data (X, Y, Z axes)</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart
          data={data}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis
            dataKey="timestamp"
            tickFormatter={formatTime}
            stroke="var(--color-text-secondary)"
            tick={{ fill: "var(--color-text-secondary)", fontSize: 12 }}
          />
          <YAxis
            stroke="var(--color-text-secondary)"
            tick={{ fill: "var(--color-text-secondary)", fontSize: 12 }}
            label={{
              value: "m/s²",
              angle: -90,
              position: "insideLeft",
              fill: "var(--color-text-secondary)",
            }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: "8px",
            }}
            labelFormatter={formatTime}
            formatter={(value) => value.toFixed(2)}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="accelX"
            name="X-axis"
            stroke="#e63946"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="accelY"
            name="Y-axis"
            stroke="#06aed5"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="accelZ"
            name="Z-axis"
            stroke="#38b000"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AccelerometerChart;
