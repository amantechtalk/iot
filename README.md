# 🐄 IoT Collar Dashboard - React Application

A comprehensive real-time monitoring dashboard for IoT cow collar devices, displaying health metrics including heart rate, SpO₂, temperature, and accelerometer data.

## 🚀 Features

- **Real-time Data Visualization**: Live charts showing 100 data points for each metric
- **Health Monitoring**: Heart rate, blood oxygen (SpO₂), body temperature, and activity tracking
- **Smart Alerts**: Automatic alerts when metrics go outside normal ranges
- **Configurable Updates**: Adjustable update intervals (500ms to 5 seconds)
- **Dark Mode**: Automatic dark mode support based on system preferences
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Toast Notifications**: Real-time alert notifications with react-toastify

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Setup Steps

1. **Create the React app**:
```bash
npx create-react-app iot-dashboard
cd iot-dashboard
```

2. **Install dependencies**:
```bash
npm install axios recharts react-toastify dayjs
```

3. **Copy all the files**:
Replace/create the following files with the provided code:
- `package.json`
- `public/index.html`
- `src/index.js`
- `src/index.css`
- `src/App.js`
- `src/config.js`
- `src/services/api.js`
- `src/services/sse.js`
- `src/components/MetricCard.js`
- `src/components/ChartCard.js`
- `src/components/AccelerometerChart.js`
- `src/components/AlertList.js`
- `src/pages/Dashboard.js`

**Note**: File names provided use dashes instead of slashes (e.g., `src-index.js` means `src/index.js`)

4. **Create folder structure**:
```bash
mkdir -p src/components
mkdir -p src/pages
mkdir -p src/services
```

5. **Start the development server**:
```bash
npm start
```

The app will open at `http://localhost:3000`

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory (optional):

```env
REACT_APP_API_BASE=http://localhost:8000
REACT_APP_SSE_URL=http://localhost:8000/sse/stream.php
```

### Health Thresholds

Modify `src/config.js` to adjust health threshold values:

```javascript
export const HEALTH_THRESHOLDS = {
  heartRate: {
    normal: { min: 50, max: 80 },  // Normal range
    warning: { min: 40, max: 100 }, // Warning range
  },
  spo2: {
    normal: { min: 96, max: 100 },
    warning: { min: 94, max: 96 },
  },
  temperature: {
    normal: { min: 37.5, max: 39.5 },
    warning: { min: 36.5, max: 40.5 },
  }
};
```

## 📊 Features Breakdown

### 1. Real-time Metrics Display
- **Heart Rate**: Displays BPM with normal (50-80), elevated, or critical status
- **SpO₂**: Blood oxygen percentage with color-coded status
- **Temperature**: Body temperature in Celsius with range indicators
- **Activity**: Accelerometer magnitude showing movement intensity

### 2. Historical Charts
- **100 Data Points**: Each chart maintains exactly 100 data points
- **Time-based X-axis**: Shows timestamps for each reading
- **Auto-scaling**: Charts automatically adjust to data ranges
- **No Animation**: Optimized for real-time updates (isAnimationActive={false})

### 3. Alert System
- **Automatic Detection**: Triggers alerts when values exceed thresholds
- **Toast Notifications**: Pop-up notifications for immediate attention
- **Alert History**: Displays last 10 alerts with timestamps
- **Color Coding**: Critical (red), Warning (orange), Info (blue)

### 4. Data Simulation
Currently uses simulated data. To connect to real backend:

1. Implement PHP backend with MySQL (structure provided in your original code)
2. Update `src/services/sse.js` to use real SSE connection
3. Modify `src/pages/Dashboard.js` to fetch initial data from API

## 🎨 Customization

### Colors
All colors use CSS variables defined in `src/index.css`:
- Light mode: Cream background with teal accents
- Dark mode: Charcoal background with cyan accents

### Update Intervals
Available options in dropdown:
- 500ms (2 Hz) - Very fast updates
- 1 second - Default, balanced
- 2 seconds - Medium speed
- 5 seconds - Slower, less resource-intensive

## 📱 Backend Integration

To connect to your PHP backend:

1. **API Endpoints** (implement these in PHP):
   - `GET /api/readings.php?deviceId=collar-001&limit=100`
   - `GET /api/alerts.php?deviceId=collar-001&limit=100`
   - `GET /sse/stream.php` (Server-Sent Events)

2. **Database Schema**:
```sql
CREATE TABLE readings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  device_id VARCHAR(50),
  timestamp DATETIME,
  heart_rate FLOAT,
  spo2 FLOAT,
  temperature FLOAT,
  accel_x FLOAT,
  accel_y FLOAT,
  accel_z FLOAT,
  battery INT
);

CREATE TABLE alerts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  device_id VARCHAR(50),
  timestamp DATETIME,
  type VARCHAR(50),
  severity VARCHAR(20),
  message TEXT
);
```

3. **Enable CORS** in your PHP backend:
```php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');
```

## 🛠️ Technologies Used

- **React 18.2.0**: UI framework
- **Recharts 2.6.2**: Chart library for data visualization
- **Axios 1.4.0**: HTTP client for API calls
- **React Toastify 9.1.3**: Toast notifications
- **Day.js 1.11.9**: Date/time formatting
- **React Scripts 5.0.1**: Build tooling

## 📈 Performance

- Optimized for 100 data points per chart
- Uses `isAnimationActive={false}` for smooth real-time updates
- Efficient state management with React hooks
- Minimal re-renders with proper dependency arrays

## 🐛 Troubleshooting

### Chart not updating
- Check console for errors
- Verify update interval is set correctly
- Ensure data structure matches expected format

### CORS errors
- Add proper CORS headers to your PHP backend
- Use proxy in `package.json` for development

### Performance issues
- Increase update interval (2s or 5s)
- Reduce data points limit in config
- Check browser console for memory leaks

## 📄 License

This project is open source and available for educational and commercial use.

## 👨‍💻 Author

Built for IoT cow collar monitoring with ❤️

---

**Need Help?** Check the inline documentation in each component or refer to:
- [React Documentation](https://react.dev)
- [Recharts Documentation](https://recharts.org)
- [React Toastify](https://fkhadra.github.io/react-toastify)
