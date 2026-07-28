import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// One-time migration: clear old shared (non-scoped) data
// This runs once so old global data doesn't leak into per-user accounts
if (!localStorage.getItem('sb_migrated_v2')) {
  // Remove old global keys (these are now per-user scoped)
  ['sb_user', 'sb_business', 'sb_products', 'sb_customers', 'sb_invoices', 'sb_trash_invoices', 'sb_audit_logs']
    .forEach(key => localStorage.removeItem(key));
  // Force re-login so users get clean scoped data
  localStorage.removeItem('sb_session_user');
  localStorage.removeItem('sb_authenticated');
  localStorage.setItem('sb_migrated_v2', 'true');
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

// Register PWA service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(reg => console.log('ServiceWorker registered successfully:', reg.scope))
      .catch(err => console.log('ServiceWorker registration failed:', err));
  });
}
