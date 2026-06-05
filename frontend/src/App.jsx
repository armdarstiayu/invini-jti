import React, { useState, lazy, Suspense } from 'react';

// React Lazy components
const Login = lazy(() => import('./pages/auth/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));

// Modern Spinner for Suspense Fallback
function LoadingSpinner() {
  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#F4F7FA',
      fontFamily: "'Poppins', sans-serif"
    }}>
      <div style={{
        width: '42px',
        height: '42px',
        borderRadius: '50%',
        border: '3px solid rgba(0, 91, 120, 0.1)',
        borderTopColor: '#005B78',
        animation: 'spin 1s linear infinite'
      }} />
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
      <span style={{ marginTop: '16px', color: '#6B7280', fontSize: '14px', fontWeight: '500' }}>
        Memuat halaman...
      </span>
    </div>
  );
}

function App() {
  const [currentPage, setCurrentPage] = useState('login');

  return (
    <Suspense fallback={<LoadingSpinner />}>
      {currentPage === 'login' ? (
        <Login onLogin={() => setCurrentPage('dashboard')} />
      ) : (
        <Dashboard onLogout={() => setCurrentPage('login')} />
      )}
    </Suspense>
  );
}

export default App;