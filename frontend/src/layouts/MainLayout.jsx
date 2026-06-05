import React, { useState } from 'react';
import {
  FaThLarge,
  FaBox,
  FaExchangeAlt,
  FaClipboardList,
  FaExclamationTriangle,
  FaFileAlt,
  FaComments,
  FaUsers,
  FaBell,
  FaSearch,
  FaSignOutAlt,
  FaCog
} from 'react-icons/fa';

function MainLayout({ children, onLogout }) {
  const [activeMenu, setActiveMenu] = useState('Dashboard');
  const [hoveredMenu, setHoveredMenu] = useState(null);
  const [hoveredLogout, setHoveredLogout] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchText, setSearchText] = useState('');

  // Sidebar Menu Configuration
  const menus = [
    { name: 'Dashboard', icon: <FaThLarge /> },
    { name: 'Inventaris', icon: <FaBox /> },
    { name: 'Pemindahan', icon: <FaExchangeAlt /> },
    { name: 'Penggunaan', icon: <FaClipboardList /> },
    { name: 'Kerusakan', icon: <FaExclamationTriangle /> },
    { name: 'Laporan', icon: <FaFileAlt /> },
    { name: 'Live Chat', icon: <FaComments /> },
    { name: 'Pengguna', icon: <FaUsers /> },
    { name: 'Notifikasi', icon: <FaBell /> },
    { name: 'Pengaturan', icon: <FaCog /> },
  ];

  const colors = {
    primary: '#005B78',
    secondary: '#00384A',
    danger: '#EF4444',
    background: '#F4F7FA',
    textDark: '#1F2937',
    textGrey: '#6B7280',
    border: '#E5E7EB',
  };

  return (
    <div style={{
      display: 'flex',
      minHeight: '100vh',
      backgroundColor: colors.background,
      fontFamily: "'Poppins', sans-serif",
      color: colors.textDark,
      overflowX: 'hidden'
    }}>
      {/* ================= SIDEBAR ================= */}
      <aside style={{
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        width: '260px',
        background: 'linear-gradient(180deg, #005B78 0%, #00384A 100%)',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 18px',
        zIndex: 100,
        color: '#FFFFFF',
        boxShadow: '4px 0 16px rgba(0,0,0,0.06)'
      }}>
        {/* LOGO */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '32px',
          paddingLeft: '6px'
        }}>
          <img
            src="/logo.png"
            alt="logo"
            style={{
              height: '38px',
              objectFit: 'contain',
              borderRadius: '6px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              padding: '4px'
            }}
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
          <div>
            <h1 style={{
              fontSize: '18px',
              fontWeight: '700',
              letterSpacing: '0.5px',
              lineHeight: '1.2'
            }}>
              Invini-JTI
            </h1>
            <span style={{
              fontSize: '10px',
              opacity: 0.7,
              fontWeight: '400'
            }}>
              Lab Inventaris System
            </span>
          </div>
        </div>

        {/* MENU LIST */}
        <nav style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          flexGrow: 1,
          overflowY: 'auto',
          marginRight: '-6px',
          paddingRight: '6px'
        }}>
          {menus.map((menu, index) => {
            const isActive = activeMenu === menu.name;
            const isHovered = hoveredMenu === index;
            return (
              <button
                key={index}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '11px 16px',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: isActive
                    ? 'rgba(255, 255, 255, 0.15)'
                    : isHovered
                      ? 'rgba(255, 255, 255, 0.08)'
                      : 'transparent',
                  color: isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.75)',
                  fontSize: '14px',
                  fontWeight: isActive ? '600' : '400',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s ease',
                  outline: 'none'
                }}
                onMouseEnter={() => setHoveredMenu(index)}
                onMouseLeave={() => setHoveredMenu(null)}
                onClick={() => setActiveMenu(menu.name)}
              >
                <span style={{
                  fontSize: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  color: isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.6)'
                }}>
                  {menu.icon}
                </span>
                <span>{menu.name}</span>
              </button>
            );
          })}
        </nav>

        {/* LOGOUT BUTTON */}
        <button
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            padding: '12px 16px',
            borderRadius: '10px',
            border: 'none',
            backgroundColor: hoveredLogout ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255, 255, 255, 0.05)',
            color: hoveredLogout ? '#FF6B6B' : 'rgba(255, 255, 255, 0.8)',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            marginTop: '20px',
            transition: 'all 0.2s ease',
            outline: 'none'
          }}
          onMouseEnter={() => setHoveredLogout(true)}
          onMouseLeave={() => setHoveredLogout(false)}
          onClick={onLogout}
        >
          <span style={{ fontSize: '16px', display: 'flex', alignItems: 'center' }}>
            <FaSignOutAlt />
          </span>
          <span>Keluar</span>
        </button>
      </aside>

      {/* ================= MAIN PANEL ================= */}
      <div style={{
        marginLeft: '260px',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        width: 'calc(100% - 260px)'
      }}>
        {/* TOPBAR */}
        <header style={{
          position: 'sticky',
          top: 0,
          height: '70px',
          backgroundColor: '#FFFFFF',
          borderBottom: `1px solid ${colors.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 32px',
          zIndex: 90,
          boxShadow: '0 2px 8px rgba(0,0,0,0.01)'
        }}>
          {/* SEARCH BAR */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: '#F3F4F6',
            borderRadius: '10px',
            padding: '8px 14px',
            width: '320px',
            gap: '10px',
            border: searchFocused ? `1px solid ${colors.primary}` : '1px solid transparent',
            transition: 'all 0.2s ease'
          }}>
            <span style={{ color: colors.textGrey, display: 'flex', alignItems: 'center' }}>
              <FaSearch />
            </span>
            <input
              type="text"
              placeholder="Cari aset, nomor seri, PIC..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              style={{
                border: 'none',
                outline: 'none',
                backgroundColor: 'transparent',
                width: '100%',
                fontSize: '13px',
                color: colors.textDark
              }}
            />
          </div>

          {/* USER & NOTIFICATION */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px'
          }}>
            <button style={{
              position: 'relative',
              border: 'none',
              background: 'none',
              fontSize: '18px',
              color: '#4B5563',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px',
              borderRadius: '50%',
              backgroundColor: '#F3F4F6',
              transition: 'background-color 0.2s'
            }}>
              <FaBell />
              <span style={{
                position: 'absolute',
                top: '4px',
                right: '4px',
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: colors.danger,
                border: '1.5px solid #FFFFFF'
              }} />
            </button>

            {/* PROFILE */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              borderLeft: `1px solid ${colors.border}`,
              paddingLeft: '24px'
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: 'rgba(0, 91, 120, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '700',
                color: colors.primary,
                fontSize: '16px',
                border: `2px solid ${colors.primary}`
              }}>
                AY
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                <span style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: colors.textDark,
                  lineHeight: '1.2'
                }}>
                  Ayu Lestari
                </span>
                <span style={{
                  fontSize: '11px',
                  color: colors.textGrey
                }}>
                  PIC Lab Komputer
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* CONTENT VIEW */}
        <main style={{
          padding: '32px',
          overflowY: 'auto',
          flexGrow: 1
        }}>
          {children}
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
