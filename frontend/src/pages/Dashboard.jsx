import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import {
  FaBox,
  FaExchangeAlt,
  FaExclamationTriangle,
  FaUsers,
  FaPlus,
  FaTools,
  FaChevronRight,
  FaHistory,
  FaWarehouse,
  FaUserCheck,
  FaHourglassHalf
} from 'react-icons/fa';
import MainLayout from '../layouts/MainLayout';
import axiosInstance from '../api/axiosInstance';

function Dashboard({ onLogout, onNavigate }) {
  const [hoveredCard, setHoveredCard] = useState(null);
  
  // State untuk Data Dinamis
  const [loading, setLoading] = useState(true);
  
  // [Materi Pertemuan 3]: State untuk menyimpan data hasil fetch API
  const [dashboardData, setDashboardData] = useState({
    stats: { total: 0, tersedia: 0, digunakan: 0, rusak: 0, stok_menipis: 0 },
    pieData: [],
    barData: [],
    damageReports: [],
    recentActivities: []
  });

  // [Materi Pertemuan 4]: Lifecycle - useEffect dipanggil sekali saat komponen pertama kali di-render (didMount)
  useEffect(() => {
    // [Materi Pertemuan 13]: Fungsi untuk melakukan HTTP GET Request ke Backend API
    const fetchDashboard = async () => {
      try {
        const response = await axiosInstance.get('/dashboard/stats');
        // [Materi Pertemuan 3]: Mengubah state menggunakan setState (setDashboardData)
        setDashboardData(response.data.data);
      } catch (err) {
        console.error("Gagal memuat data dashboard", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  // Colors Palette
  const colors = {
    primary: '#005B78',
    secondary: '#00384A',
    danger: '#EF4444',
    success: '#10B981',
    warning: '#F5A524',
    info: '#3B82F6',
    background: '#F4F7FA',
    textDark: '#1F2937',
    textGrey: '#6B7280',
    border: '#E5E7EB',
  };

  // Map Pie Data Colors
  const pieData = dashboardData.pieData.map(item => ({
    ...item,
    color: colors[item.key] || colors.primary
  }));

  const barData = dashboardData.barData;

  // Map Recent Activities Styling
  const recentActivities = dashboardData.recentActivities.map(act => {
    let icon, color;
    if (act.type === 'add') { icon = <FaPlus />; color = colors.success; }
    else if (act.type === 'move') { icon = <FaExchangeAlt />; color = colors.info; }
    else if (act.type === 'damage') { icon = <FaExclamationTriangle />; color = colors.danger; }
    else { icon = <FaTools />; color = colors.warning; }
    
    return { ...act, icon, color };
  });

  // Map Damage Reports Styling
  const damageReports = dashboardData.damageReports.map(rep => {
    let statusIcon, statusColor;
    if (rep.status === 'Proses Pengecekan' || rep.status === 'menunggu') {
      statusIcon = <FaHourglassHalf />; statusColor = colors.warning;
    } else if (rep.status === 'Sedang Diperbaiki' || rep.status === 'diperbaiki') {
      statusIcon = <FaTools />; statusColor = colors.info;
    } else if (rep.status === 'Selesai' || rep.status === 'selesai') {
      statusIcon = <FaUserCheck />; statusColor = colors.success;
    } else {
      statusIcon = <FaExclamationTriangle />; statusColor = colors.danger;
    }

    return { ...rep, statusIcon, statusColor, status: rep.status.charAt(0).toUpperCase() + rep.status.slice(1) };
  });

  // Summary Stat Cards Configuration
  const stats = [
    {
      title: 'Total Aset',
      value: dashboardData.stats.total,
      icon: <FaWarehouse />,
      color: '#4F46E5',
      bgLight: 'rgba(79, 70, 229, 0.1)',
      desc: 'Total unit terinventarisir'
    },
    {
      title: 'Tersedia',
      value: dashboardData.stats.tersedia,
      icon: <FaUserCheck />,
      color: colors.success,
      bgLight: 'rgba(16, 185, 129, 0.1)',
      desc: 'Dapat digunakan segera'
    },
    {
      title: 'Digunakan',
      value: dashboardData.stats.digunakan,
      icon: <FaUsers />,
      color: colors.info,
      bgLight: 'rgba(59, 130, 246, 0.1)',
      desc: 'Sedang dipinjam/aktif'
    },
    {
      title: 'Rusak',
      value: dashboardData.stats.rusak,
      icon: <FaExclamationTriangle />,
      color: colors.danger,
      bgLight: 'rgba(239, 68, 68, 0.1)',
      desc: 'Perlu perbaikan/tindakan'
    },
    {
      title: 'Stok Menipis',
      value: dashboardData.stats.stok_menipis,
      icon: <FaTools />,
      color: colors.warning,
      bgLight: 'rgba(245, 165, 36, 0.1)',
      desc: 'Batas minimum inventaris'
    }
  ];

  if (loading) {
    return (
      <MainLayout onLogout={onLogout} activePage="Dashboard" onNavigate={onNavigate}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', minHeight: '400px' }}>
          <div style={{ textAlign: 'center', color: colors.textGrey }}>
            <h3>Memuat Data Dashboard...</h3>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout onLogout={onLogout} activePage="Dashboard" onNavigate={onNavigate}>
      {/* HEADER */}
      <div style={{ marginBottom: '28px' }}>
        <h2 style={{
          fontSize: '24px',
          fontWeight: '700',
          color: colors.secondary,
          marginBottom: '4px'
        }}>
          Dashboard
        </h2>
        <p style={{
          fontSize: '14px',
          color: colors.textGrey
        }}>
          Sistem Inventaris Laboratorium JTI • Ringkasan Aset Real-time
        </p>
      </div>

      {/* ================= STATS CARDS ================= */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '20px',
        marginBottom: '28px'
      }}>
        {stats.map((stat, idx) => {
          const isHovered = hoveredCard === idx;
          return (
            <div
              key={idx}
              onMouseEnter={() => setHoveredCard(idx)}
              onMouseLeave={() => setHoveredCard(null)}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '14px',
                padding: '20px',
                boxShadow: isHovered
                  ? '0 10px 25px rgba(0, 0, 0, 0.06)'
                  : '0 4px 16px rgba(0, 0, 0, 0.02)',
                border: isHovered
                  ? `1px solid ${stat.color}`
                  : '1px solid rgba(229, 231, 235, 0.7)',
                display: 'flex',
                flexDirection: 'column',
                transform: isHovered ? 'translateY(-4px)' : 'none',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                cursor: 'pointer'
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '14px'
              }}>
                <span style={{
                  fontSize: '13px',
                  fontWeight: '600',
                  color: colors.textGrey
                }}>
                  {stat.title}
                </span>
                <span style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  backgroundColor: stat.bgLight,
                  color: stat.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '16px'
                }}>
                  {stat.icon}
                </span>
              </div>
              
              <span style={{
                fontSize: '28px',
                fontWeight: '700',
                color: colors.textDark,
                lineHeight: '1',
                marginBottom: '4px'
              }}>
                {stat.value.toLocaleString('id-ID')}
              </span>

              <span style={{
                fontSize: '11px',
                color: colors.textGrey,
                marginTop: '2px'
              }}>
                {stat.desc}
              </span>
            </div>
          );
        })}
      </div>

      {/* ================= CHARTS SECTION ================= */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))',
        gap: '24px',
        marginBottom: '28px'
      }}>
        {/* PIE CHART */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 4px 16px rgba(0,0,0,0.02)',
          border: '1px solid rgba(229, 231, 235, 0.7)',
          display: 'flex',
          flexDirection: 'column',
          minHeight: '380px'
        }}>
          <h3 style={{
            fontSize: '16px',
            fontWeight: '700',
            color: colors.secondary,
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span style={{ color: colors.primary }}><FaBox /></span>
            Status Aset Inventaris
          </h3>
          
          <div style={{ flexGrow: 1, position: 'relative', width: '100%', height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E5E7EB',
                    fontFamily: "'Poppins', sans-serif",
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
                  }} 
                />
                <Legend 
                  verticalAlign="bottom" 
                  height={36}
                  iconType="circle"
                  iconSize={10}
                  wrapperStyle={{
                    fontFamily: "'Poppins', sans-serif",
                    fontSize: '11px',
                    marginTop: '10px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* BAR CHART */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 4px 16px rgba(0,0,0,0.02)',
          border: '1px solid rgba(229, 231, 235, 0.7)',
          display: 'flex',
          flexDirection: 'column',
          minHeight: '380px'
        }}>
          <h3 style={{
            fontSize: '16px',
            fontWeight: '700',
            color: colors.secondary,
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <span style={{ color: colors.primary }}><FaWarehouse /></span>
            Distribusi Aset Per Laboratorium
          </h3>

          <div style={{ flexGrow: 1, width: '100%', height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fill: colors.textGrey, fontSize: 10, fontFamily: 'Poppins' }}
                  axisLine={{ stroke: '#E5E7EB' }}
                  tickLine={false}
                />
                <YAxis 
                  tick={{ fill: colors.textGrey, fontSize: 10, fontFamily: 'Poppins' }}
                  axisLine={{ stroke: '#E5E7EB' }}
                  tickLine={false}
                />
                <Tooltip 
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E5E7EB',
                    fontFamily: "'Poppins', sans-serif",
                    fontSize: '12px'
                  }}
                  cursor={{ fill: 'rgba(0, 91, 120, 0.04)' }}
                />
                <Bar dataKey="Aset" fill={colors.primary} radius={[6, 6, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ================= RECENT ACTIVITY & LOGS ================= */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))',
        gap: '24px'
      }}>
        {/* RECENT ACTIVITIES */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 4px 16px rgba(0,0,0,0.02)',
          border: '1px solid rgba(229, 231, 235, 0.7)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px'
          }}>
            <h3 style={{
              fontSize: '16px',
              fontWeight: '700',
              color: colors.secondary,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span style={{ color: colors.primary }}><FaHistory /></span>
              Aktivitas Terbaru
            </h3>
            <button style={{
              border: 'none',
              background: 'none',
              color: colors.primary,
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              Lihat Semua <FaChevronRight style={{ fontSize: '9px' }} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {recentActivities.map((act) => (
              <div key={act.id} style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: `${act.color}15`,
                  color: act.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  flexShrink: 0,
                  marginTop: '2px'
                }}>
                  {act.icon}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                  <p style={{
                    fontSize: '13px',
                    color: colors.textDark,
                    lineHeight: '1.4',
                    margin: 0
                  }}>
                    <strong style={{ fontWeight: '600' }}>{act.user}</strong> {act.action}{' '}
                    <span style={{ color: colors.primary, fontWeight: '500' }}>{act.target}</span>
                  </p>
                  <span style={{
                    fontSize: '11px',
                    color: colors.textGrey,
                    marginTop: '3px'
                  }}>
                    {act.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RECENT DAMAGE REPORTS */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 4px 16px rgba(0,0,0,0.02)',
          border: '1px solid rgba(229, 231, 235, 0.7)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px'
          }}>
            <h3 style={{
              fontSize: '16px',
              fontWeight: '700',
              color: colors.secondary,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span style={{ color: colors.danger }}><FaExclamationTriangle /></span>
              Laporan Kerusakan Terbaru
            </h3>
            <button style={{
              border: 'none',
              background: 'none',
              color: colors.primary,
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              Kelola Laporan <FaChevronRight style={{ fontSize: '9px' }} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {damageReports.map((report) => (
              <div
                key={report.id}
                style={{
                  border: `1px solid ${colors.border}`,
                  borderRadius: '10px',
                  padding: '12px 16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  backgroundColor: 'rgba(244, 247, 250, 0.3)'
                }}
              >
                <div>
                  <h4 style={{
                    fontSize: '13px',
                    fontWeight: '600',
                    color: colors.textDark,
                    margin: '0 0 4px 0'
                  }}>
                    {report.item}
                  </h4>
                  <p style={{
                    fontSize: '11px',
                    color: colors.textGrey,
                    margin: 0
                  }}>
                    Lokasi: <span style={{ fontWeight: '500' }}>{report.location}</span> • Oleh: {report.reportedBy}
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                  <span style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '11px',
                    fontWeight: '600',
                    color: report.statusColor,
                    backgroundColor: `${report.statusColor}10`,
                    padding: '4px 8px',
                    borderRadius: '6px'
                  }}>
                    {report.statusIcon}
                    {report.status}
                  </span>
                  <span style={{ fontSize: '10px', color: colors.textGrey }}>
                    {report.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export default Dashboard;
