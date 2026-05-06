import React from 'react';
import { useAuth } from '../context/AuthContext';
import IndiaEVMap from '../components/IndiaEVMap';

export default function Home() {
  const { user, logout } = useAuth();
  return (
    <div style={{
      minHeight: '100vh',
      padding: 32,
      background: `radial-gradient(600px 200px at -100px -100px, #eef2ff 0%, transparent 70%),\n                   radial-gradient(500px 250px at 110% -50px, #ecfeff 0%, transparent 70%),\n                   radial-gradient(500px 300px at -50px 110%, #fef9c3 0%, transparent 70%),\n                   #f7f8fb`
    }}>
      <div style={{
        maxWidth: 1100,
        margin: '0 auto'
      }}>
        <div style={{
          background: '#ffffff',
          border: '1px solid #e5e7eb',
          color: '#0f172a',
          padding: 24,
          borderRadius: 16,
          width: '100%',
          boxShadow: '0 10px 30px rgba(2, 6, 23, 0.08)',
          margin: '0 auto'
        }}>
          <h2 style={{ marginTop: 0, marginBottom: 6 }}>Welcome, {user?.name || 'User'} 👋</h2>
          <p style={{ opacity: 0.9, marginTop: 0, marginBottom: 20, color: '#475569' }}>
            You are now logged in to EV.
          </p>
          <div>
            <button
              onClick={logout}
              style={{
                padding: '10px 16px',
                borderRadius: 10,
                border: '1px solid #dc2626',
                background: 'linear-gradient(180deg, #ef4444, #dc2626)',
                color: 'white',
                cursor: 'pointer'
              }}
            >
              Logout
            </button>
          </div>
        </div>

        {/* Map container */}
        <div style={{
          marginTop: 32,
          width: '100%',
          height: 600
        }}>
          <IndiaEVMap />
        </div>
      </div>
    </div>
  );
}
