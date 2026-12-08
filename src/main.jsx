import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App.jsx';
import Dashboard from './pages/Dashboard.jsx';
import OrderHistory from './pages/OrderHistory.jsx';
import InventoryManagement from './pages/InventoryManagement.jsx';
import Attendance from './pages/Attendance.jsx';
import MenuManager from './pages/MenuManager.jsx';
import AuthGate from './auth/AuthGate.jsx';
import { registerServiceWorker } from './pwa/pwa';
import './index.css';

// PWA: installable + opens offline (production builds only). Importing pwa.js this
// early also captures the browser's install offer for the "Install app" button.
registerServiceWorker();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthGate>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/history" element={<OrderHistory />} />
          <Route path="/inventory" element={<InventoryManagement />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/menu-manager" element={<MenuManager />} />
          <Route path="*" element={<App />} />
        </Routes>
      </AuthGate>
    </BrowserRouter>
  </React.StrictMode>
);
