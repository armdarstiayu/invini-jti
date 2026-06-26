import React, { useState, useEffect } from 'react';
import MainLayout from '../layouts/MainLayout';
import {
  FaBell, FaCheck, FaExclamationTriangle, FaExchangeAlt, FaBox, FaTimes, FaInfoCircle
} from 'react-icons/fa';
import axiosInstance from '../api/axiosInstance';

export default function Notifikasi({ onLogout, onNavigate }) {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('Semua');
  const [loading, setLoading] = useState(true);

  const colors = {
    primary: '#005B78',
    secondary: '#00384A',
    danger: '#EF4444',
    warning: '#F5A524',
    success: '#10B981',
    info: '#3B82F6',
    background: '#F4F7FA',
    textDark: '#1F2937',
    textGrey: '#6B7280',
    border: '#E5E7EB',
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/notifikasi');
      if (res.data && res.data.data) {
        setNotifications(res.data.data);
      }
    } catch (error) {
      console.error("Gagal mengambil notifikasi", error);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'warning': return <FaExclamationTriangle />;
      case 'approval': return <FaExchangeAlt />;
      case 'system': return <FaBox />;
      case 'info': return <FaInfoCircle />;
      default: return <FaBell />;
    }
  };

  const getIconColor = (type) => {
    switch (type) {
      case 'warning': return colors.danger;
      case 'approval': return colors.success;
      case 'system': return colors.info;
      case 'info': return colors.primary;
      default: return colors.primary;
    }
  };

  const getIconBg = (type) => {
    switch (type) {
      case 'warning': return '#FEE2E2';
      case 'approval': return '#D1FAE5';
      case 'system': return '#DBEAFE';
      case 'info': return `${colors.primary}15`;
      default: return `${colors.primary}15`;
    }
  };

  const markAllAsRead = async () => {
    try {
      await axiosInstance.put('/notifikasi/read-all');
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error("Gagal menandai semua sudah dibaca", err);
    }
  };

  const markAsRead = async (id) => {
    const notif = notifications.find(n => n.id === id);
    if (notif && notif.isRead) return; // already read

    try {
      await axiosInstance.put(`/notifikasi/${id}/read`);
      setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error("Gagal menandai sudah dibaca", err);
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'Belum Dibaca') return !n.isRead;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <MainLayout onLogout={onLogout} activePage="Notifikasi" onNavigate={onNavigate}>
      <div style={{ fontFamily: '"Poppins", sans-serif', color: colors.textDark, minHeight: '100%' }}>

        {/* Header Section */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px'
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '600', color: colors.textDark, display: 'flex', alignItems: 'center', gap: '10px' }}>
              Pusat Notifikasi
              {unreadCount > 0 && (
                <span style={{
                  backgroundColor: colors.danger,
                  color: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: '700',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '24px'
                }}>
                  {unreadCount} Baru
                </span>
              )}
            </h2>
            <p style={{ margin: '4px 0 0', color: colors.textGrey, fontSize: '14px' }}>
              Pembaruan aktivitas dan informasi sistem Invini-JTI.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              style={{
                padding: '8px 16px', borderRadius: '6px', border: `1px solid ${colors.border}`,
                outline: 'none', fontFamily: '"Poppins", sans-serif', color: colors.textDark,
                backgroundColor: '#FFFFFF', fontSize: '13px', cursor: 'pointer'
              }}
            >
              <option value="Semua">Semua Notifikasi</option>
              <option value="Belum Dibaca">Belum Dibaca</option>
            </select>
            <button
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              style={{
                backgroundColor: unreadCount > 0 ? '#FFFFFF' : '#F9FAFB',
                color: unreadCount > 0 ? colors.primary : colors.textGrey,
                border: `1px solid ${unreadCount > 0 ? colors.primary : colors.border}`,
                padding: '8px 16px',
                borderRadius: '6px',
                cursor: unreadCount > 0 ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13px',
                fontWeight: '500',
                fontFamily: '"Poppins", sans-serif',
                transition: 'all 0.2s',
              }}
            >
              <FaCheck /> Tandai Semua Dibaca
            </button>
          </div>
        </div>

        {/* Notifikasi List */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          border: `1px solid ${colors.border}`,
          boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
          overflow: 'hidden'
        }}>
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notif, index) => (
              <div
                key={notif.id}
                onClick={() => markAsRead(notif.id)}
                style={{
                  display: 'flex',
                  gap: '16px',
                  padding: '20px 24px',
                  borderBottom: index < filteredNotifications.length - 1 ? `1px solid ${colors.border}` : 'none',
                  backgroundColor: notif.isRead ? '#FFFFFF' : '#F0F9FF',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s',
                  position: 'relative'
                }}
                onMouseOver={(e) => {
                  if (notif.isRead) e.currentTarget.style.backgroundColor = '#F9FAFB';
                }}
                onMouseOut={(e) => {
                  if (notif.isRead) e.currentTarget.style.backgroundColor = '#FFFFFF';
                }}
              >
                {!notif.isRead && (
                  <div style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: '4px',
                    backgroundColor: colors.info
                  }} />
                )}

                {/* Icon */}
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  backgroundColor: getIconBg(notif.tipe),
                  color: getIconColor(notif.tipe),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px',
                  flexShrink: 0
                }}>
                  {getIcon(notif.tipe)}
                </div>

                {/* Content */}
                <div style={{ flex: 1, paddingRight: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                    <h4 style={{
                      margin: 0,
                      fontSize: '15px',
                      fontWeight: notif.isRead ? '500' : '600',
                      color: colors.textDark
                    }}>
                      {notif.judul}
                    </h4>
                    <span style={{ fontSize: '12px', color: colors.textGrey, whiteSpace: 'nowrap' }}>
                      {notif.waktu}
                    </span>
                  </div>
                  <p style={{
                    margin: 0,
                    fontSize: '13.5px',
                    color: notif.isRead ? colors.textGrey : colors.textDark,
                    lineHeight: '1.5'
                  }}>
                    {notif.pesan}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div style={{
              padding: '60px 20px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <div style={{
                width: '64px', height: '64px', borderRadius: '50%',
                backgroundColor: '#F3F4F6', color: '#D1D5DB',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '28px', marginBottom: '16px'
              }}>
                <FaBell />
              </div>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: colors.textDark, fontWeight: '600' }}>
                Belum Ada Notifikasi Baru
              </h3>
              <p style={{ margin: 0, fontSize: '14px', color: colors.textGrey }}>
                Saat ini tidak ada notifikasi yang sesuai dengan filter Anda.
              </p>
            </div>
          )}
        </div>

      </div>
    </MainLayout>
  );
}
