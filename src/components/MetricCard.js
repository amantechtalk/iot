import React from "react";

const MetricCard = ({ title, value, unit, status, statusText }) => (
  <div className="metric-card">
    <div className="metric-header">
      <span className="metric-title">{title}</span>
      <span className={`metric-status status-${status}`}>{statusText}</span>
    </div>
    <div>
      <span className="metric-value">{value}</span>
      <span className="metric-unit">{unit}</span>
    </div>
  </div>
);

export default MetricCard;
