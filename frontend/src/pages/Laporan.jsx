import React, { useState, useEffect, useMemo } from 'react';
// [Materi Pertemuan 2]: Reusable Component MainLayout untuk Navigation Bar & Layout dasar
import MainLayout from '../layouts/MainLayout';
import { 
  FaFilePdf, FaFileExcel, FaSearch, FaFilter, FaPrint
} from 'react-icons/fa';
// [Materi Pertemuan 13]: Axios Instance terpusat dengan Interceptor
import axiosInstance from '../api/axiosInstance';

export default function Laporan({ onLogout, onNavigate }) {
  // [Materi Pertemuan 3]: inisialisasi Local State dengan Default Value
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [filterLokasi, setFilterLokasi] = useState('Semua');

  // [Materi Pertemuan 4]: useEffect dijalankan hanya sekali pada proses mount (dependencies array [])
  useEffect(() => {
    fetchAsets();
  }, []);

  const fetchAsets = async () => {
    try {
      setIsLoading(true);
      const response = await axiosInstance.get('/asets');
      if (response.data && response.data.data) {
        setData(response.data.data);
      }
    } catch (error) {
      console.error('Gagal mengambil data laporan aset:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const colors = {
    primary: '#005B78',
    secondary: '#00384A',
    danger: '#EF4444',
    success: '#10B981',
    info: '#3B82F6',
    background: '#F4F7FA',
    textDark: '#1F2937',
    textGrey: '#6B7280',
    border: '#E5E7EB',
  };

  const getStatusDisplay = (statusStr) => {
    if (!statusStr) return '-';
    if (statusStr === 'stok') return 'Tersedia';
    if (statusStr === 'digunakan') return 'Digunakan';
    if (statusStr === 'rusak') return 'Rusak';
    return statusStr;
  };

  const filteredData = useMemo(() => {
    return data.filter(item => {
      const nama = item.nama_aset || '';
      const seri = item.kode_aset || '';
      const lokasi = item.laboratorium?.nama_lab || '';
      const statusDisplay = getStatusDisplay(item.status);

      const matchSearch = nama.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          seri.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = filterStatus === 'Semua' || statusDisplay === filterStatus;
      const matchLokasi = filterLokasi === 'Semua' || lokasi === filterLokasi;
      return matchSearch && matchStatus && matchLokasi;
    });
  }, [data, searchQuery, filterStatus, filterLokasi]);

  const handleExportExcel = () => {
    const headers = ['No', 'Nama Aset', 'Nomor Seri', 'Jenis', 'Lokasi', 'Status', 'Tanggal Masuk'];
    const csvContent = [
      headers.join(','),
      ...filteredData.map((item, index) => {
        const tglMasuk = item.created_at ? new Date(item.created_at).toLocaleDateString('id-ID') : '-';
        return [
          index + 1,
          `"${item.nama_aset || '-'}"`,
          `"${item.kode_aset || '-'}"`,
          `"${item.kategori?.nama_kategori || '-'}"`,
          `"${item.laboratorium?.nama_lab || '-'}"`,
          `"${getStatusDisplay(item.status)}"`,
          `"${tglMasuk}"`
        ].join(',');
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'Laporan_Inventaris_JTI.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    window.print();
  };

  const thStyle = {
    padding: '12px 16px',
    color: colors.textGrey,
    fontWeight: '600',
    fontSize: '14px',
    borderBottom: `2px solid ${colors.border}`,
    whiteSpace: 'nowrap'
  };

  const tdStyle = {
    padding: '16px',
    fontSize: '14px',
    color: colors.textDark,
    borderBottom: `1px solid ${colors.border}`
  };

  return (
    <MainLayout onLogout={onLogout} activePage="Laporan" onNavigate={onNavigate}>
      {/* Tambahkan CSS khusus untuk menyembunyikan elemen selain tabel saat print PDF */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #laporan-print-area, #laporan-print-area * {
            visibility: visible;
          }
          #laporan-print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div style={{ fontFamily: '"Poppins", sans-serif', color: colors.textDark, minHeight: '100%', backgroundColor: colors.background }}>
        
        {/* Header Section */}
        <div className="no-print" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '600', color: colors.textDark }}>Laporan Inventaris</h2>
            <p style={{ margin: '4px 0 0', color: colors.textGrey, fontSize: '14px' }}>
              Lihat dan unduh laporan data aset laboratorium JTI.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={handleExportExcel}
              style={{
                backgroundColor: '#10B981', // Hijau khas Excel
                color: '#FFFFFF',
                border: 'none',
                padding: '10px 16px',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '14px',
                fontWeight: '500',
                fontFamily: '"Poppins", sans-serif',
                transition: 'opacity 0.2s',
                boxShadow: '0 2px 4px rgba(16, 185, 129, 0.2)'
              }}
              onMouseOver={(e) => e.currentTarget.style.opacity = 0.9}
              onMouseOut={(e) => e.currentTarget.style.opacity = 1}
            >
              <FaFileExcel /> Export Excel (CSV)
            </button>
            <button
              onClick={handleExportPDF}
              style={{
                backgroundColor: '#EF4444', // Merah khas PDF
                color: '#FFFFFF',
                border: 'none',
                padding: '10px 16px',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '14px',
                fontWeight: '500',
                fontFamily: '"Poppins", sans-serif',
                transition: 'opacity 0.2s',
                boxShadow: '0 2px 4px rgba(239, 68, 68, 0.2)'
              }}
              onMouseOver={(e) => e.currentTarget.style.opacity = 0.9}
              onMouseOut={(e) => e.currentTarget.style.opacity = 1}
            >
              <FaPrint /> Cetak / Export PDF
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="no-print" style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flexGrow: 1, maxWidth: '350px' }}>
            <FaSearch style={{ position: 'absolute', top: '12px', left: '14px', color: colors.textGrey }} />
            <input 
              type="text" 
              placeholder="Cari aset..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%', padding: '10px 14px 10px 38px', borderRadius: '8px',
                border: `1px solid ${colors.border}`, outline: 'none', fontFamily: '"Poppins", sans-serif',
                fontSize: '14px', backgroundColor: '#FFFFFF', boxSizing: 'border-box'
              }}
            />
          </div>
          
          <div style={{ position: 'relative' }}>
            <FaFilter style={{ position: 'absolute', top: '12px', left: '14px', color: colors.textGrey }} />
            <select 
              value={filterLokasi} 
              onChange={(e) => setFilterLokasi(e.target.value)}
              style={{
                padding: '10px 16px 10px 38px', borderRadius: '8px', border: `1px solid ${colors.border}`,
                outline: 'none', fontFamily: '"Poppins", sans-serif', color: colors.textDark, 
                backgroundColor: '#FFFFFF', fontSize: '14px', cursor: 'pointer', appearance: 'none', minWidth: '160px',
              }}
            >
              <option value="Semua">Semua Lokasi</option>
              <option value="Lab Komputer 1">Lab Komputer 1</option>
              <option value="Lab Komputer 2">Lab Komputer 2</option>
              <option value="Lab Jaringan">Lab Jaringan</option>
              <option value="Ruang Server">Ruang Server</option>
              <option value="Gudang">Gudang</option>
            </select>
          </div>

          <div style={{ position: 'relative' }}>
            <FaFilter style={{ position: 'absolute', top: '12px', left: '14px', color: colors.textGrey }} />
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              style={{
                padding: '10px 16px 10px 38px', borderRadius: '8px', border: `1px solid ${colors.border}`,
                outline: 'none', fontFamily: '"Poppins", sans-serif', color: colors.textDark, 
                backgroundColor: '#FFFFFF', fontSize: '14px', cursor: 'pointer', appearance: 'none', minWidth: '160px',
              }}
            >
              <option value="Semua">Semua Status</option>
              <option value="Tersedia">Tersedia</option>
              <option value="Digunakan">Digunakan</option>
              <option value="Rusak">Rusak</option>
            </select>
          </div>
        </div>

        {/* Area Print (Tabel Data) */}
        <div id="laporan-print-area" style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '8px',
          padding: '24px',
          border: `1px solid ${colors.border}`,
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
          overflowX: 'auto'
        }}>
          
          <div className="print-header" style={{ display: 'none', marginBottom: '20px', textAlign: 'center' }}>
             <h2 style={{ margin: 0 }}>Laporan Inventaris Aset JTI</h2>
             <p style={{ margin: '4px 0 0', color: colors.textGrey }}>Dicetak pada: {new Date().toLocaleDateString('id-ID')}</p>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr>
                <th style={thStyle}>No</th>
                <th style={thStyle}>Nama Aset</th>
                <th style={thStyle}>Nomor Seri</th>
                <th style={thStyle}>Lokasi</th>
                <th style={thStyle}>Tgl Masuk</th>
                <th style={thStyle}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((item, index) => {
                let statusBg, statusColor;
                const statusDisplay = getStatusDisplay(item.status);
                
                if (item.status === 'stok') {
                  statusBg = '#DEF7EC'; statusColor = '#03543F';
                } else if (item.status === 'digunakan') {
                  statusBg = '#E1EFFE'; statusColor = '#1E429F';
                } else {
                  statusBg = '#FEE2E2'; statusColor = colors.danger;
                }

                const tglMasuk = item.created_at ? new Date(item.created_at).toLocaleDateString('id-ID') : '-';

                return (
                  <tr key={item.id_aset || index}>
                    <td style={tdStyle}>{index + 1}</td>
                    <td style={{ ...tdStyle, fontWeight: '500' }}>{item.nama_aset || '-'}</td>
                    <td style={{ ...tdStyle, color: colors.textGrey }}>{item.kode_aset || '-'}</td>
                    <td style={{ ...tdStyle, color: colors.textGrey }}>{item.laboratorium?.nama_lab || '-'}</td>
                    <td style={{ ...tdStyle, color: colors.textGrey }}>{tglMasuk}</td>
                    <td style={tdStyle}>
                      <span style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '600',
                        backgroundColor: statusBg,
                        color: statusColor,
                        display: 'inline-block'
                      }}>
                        {statusDisplay}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {filteredData.length === 0 && (
                 <tr>
                    <td colSpan="6" style={{ padding: '32px', textAlign: 'center', color: colors.textGrey, fontSize: '14px' }}>
                      Data laporan tidak ditemukan.
                    </td>
                 </tr>
              )}
            </tbody>
          </table>
          <style>{`
            @media print {
              .print-header { display: block !important; }
            }
          `}</style>
        </div>

      </div>
    </MainLayout>
  );
}
