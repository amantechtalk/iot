import React from "react";

const AlertList = ({ alerts }) => {
  if (!alerts || alerts.length === 0) {
    return <div className="no-data">No alerts</div>;
  }

  return (
    <div>
      {alerts.map((alert) => (
        <div key={alert.id} className={`alert-item ${alert.type}`}>
          <div className="alert-icon">
            {alert.type === "critical"
              ? "🚨"
              : alert.type === "warning"
              ? "⚠️"
              : "ℹ️"}
          </div>
          <div className="alert-content">
            <div className="alert-title">{alert.title}</div>
            <div>{alert.message}</div>
            <div className="alert-time">{alert.time}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AlertList;
