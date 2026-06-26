import React, { Suspense, lazy } from 'react';
// [Materi Pertemuan 6]: Penggunaan React Router DOM untuk navigasi antar halaman (SPA)
import { Routes, Route, Navigate } from 'react-router-dom';
// [Materi Pertemuan 7]: Penggunaan Global State Management (Zustand/Redux) untuk menyimpan session user
import useAuthStore from './store/useAuthStore';

// Lazy loading components
const Login = lazy(() => import('./pages/auth/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Inventaris = lazy(() => import('./pages/Inventaris'));
const PemindahanAset = lazy(() => import('./pages/PemindahanAset'));
const PenggunaanAset = lazy(() => import('./pages/PenggunaanAset'));
const LaporanKerusakanPIC = lazy(() => import('./pages/LaporanKerusakanPIC'));
const PersetujuanAset = lazy(() => import('./pages/PersetujuanAset'));
const LiveChat = lazy(() => import('./pages/LiveChat'));
const Notifikasi = lazy(() => import('./pages/Notifikasi'));
const Laporan = lazy(() => import('./pages/Laporan'));
const Pengguna = lazy(() => import('./pages/Pengguna'));
const OpnameFisik = lazy(() => import('./pages/OpnameFisik'));
const PerbaikanAsetTeknisi = lazy(() => import('./pages/PerbaikanAsetTeknisi'));

// Modern Spinner for Suspense Fallback
function LoadingSpinner() {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      height: '100vh', backgroundColor: '#F4F7FA', fontFamily: '"Poppins", sans-serif'
    }}>
      <div style={{
        width: '40px', height: '40px', border: '4px solid #E5E7EB',
        borderTop: '4px solid #005B70', borderRadius: '50%',
        animation: 'spin 1s linear infinite'
      }} />
      <p style={{ marginTop: '16px', color: '#6B7280', fontSize: '14px', fontWeight: '500' }}>Memuat halaman...</p>
      <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// Komponen Gembok Logika (RBAC Wrapper) untuk react-router-dom
function ProtectedRoute({ allowedRoles, children }) {
  const user = useAuthStore((state) => state.user);
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', fontFamily: '"Poppins", sans-serif' }}>
        <h2 style={{ color: '#EF4444' }}>Akses Ditolak 🛑</h2>
        <p>Anda tidak memiliki hak akses untuk membuka halaman ini.</p>
      </div>
    );
  }

  return children;
}

function App() {
  const user = useAuthStore((state) => state.user);

  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
        
        <Route path="/" element={<ProtectedRoute allowedRoles={['admin', 'kajur', 'kalab', 'pic', 'teknisi']}><Dashboard /></ProtectedRoute>} />
        <Route path="/inventaris" element={<ProtectedRoute allowedRoles={['admin', 'kalab']}><Inventaris /></ProtectedRoute>} />
        <Route path="/opname-fisik" element={<ProtectedRoute allowedRoles={['admin', 'kalab']}><OpnameFisik /></ProtectedRoute>} />
        <Route path="/pemindahan" element={<ProtectedRoute allowedRoles={['pic']}><PemindahanAset /></ProtectedRoute>} />
        <Route path="/penggunaan" element={<ProtectedRoute allowedRoles={['pic', 'teknisi']}><PenggunaanAset /></ProtectedRoute>} />
        <Route path="/kerusakan" element={<ProtectedRoute allowedRoles={['pic']}><LaporanKerusakanPIC /></ProtectedRoute>} />
        <Route path="/persetujuan" element={<ProtectedRoute allowedRoles={['pic']}><PersetujuanAset /></ProtectedRoute>} />
        <Route path="/perbaikan" element={<ProtectedRoute allowedRoles={['teknisi']}><PerbaikanAsetTeknisi /></ProtectedRoute>} />
        <Route path="/live-chat" element={<ProtectedRoute allowedRoles={['pic', 'teknisi']}><LiveChat /></ProtectedRoute>} />
        <Route path="/notifikasi" element={<ProtectedRoute allowedRoles={['admin', 'kalab', 'teknisi', 'pic', 'kajur']}><Notifikasi /></ProtectedRoute>} />
        <Route path="/laporan" element={<ProtectedRoute allowedRoles={['admin', 'kajur', 'kalab']}><Laporan /></ProtectedRoute>} />
        <Route path="/pengguna" element={<ProtectedRoute allowedRoles={['admin']}><Pengguna /></ProtectedRoute>} />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;