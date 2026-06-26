import React, { useState, useEffect, useMemo } from 'react';
import MainLayout from '../layouts/MainLayout';
import { 
  FaCheck, FaTimes, FaSearch, FaFilter, 
  FaSort, FaSortUp, FaSortDown, FaChevronLeft, FaChevronRight,
  FaPaperPlane
} from 'react-icons/fa';
import axiosInstance from '../api/axiosInstance';

const PersetujuanAset = ({ onLogout, onNavigate }) => {
  const colors = {
    primary: '#005B70',
    secondary: '#003B4A',
    danger: '#EF4444',
    success: '#10B981',
    background: '#F4F7FA',
    textDark: '#1F2937',
    textGrey: '#6B7280',
    border: '#E5E7EB',
  };

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  // States untuk Filter, Sort & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('Menunggu');
  const [sortConfig, setSortConfig] = useState({ key: 'created_at', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // State untuk Modal Penolakan
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [catatanPenolakan, setCatatanPenolakan] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/persetujuan');
      if (res.data && res.data.data) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error("Gagal mengambil data persetujuan", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await axiosInstance.post(`/persetujuan/${id}`, { action: 'approve' });
      alert('Berhasil menyetujui pengajuan');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyetujui pengajuan');
    }
  };

  const openRejectModal = (item) => {
    setSelectedRequest(item);
    setCatatanPenolakan('');
    setIsRejectModalOpen(true);
  };

  const submitReject = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post(`/persetujuan/${selectedRequest.id}`, { action: 'reject', catatan: catatanPenolakan });
      alert('Berhasil menolak pengajuan');
      setIsRejectModalOpen(false);
      setSelectedRequest(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menolak pengajuan');
    }
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const processedData = useMemo(() => {
    let filteredData = data.filter(item => {
      const matchSearch = 
        item.namaTeknisi.toLowerCase().includes(searchQuery.toLowerCase()) || 
        item.namaAset.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = filterStatus === 'Semua' || item.status === filterStatus;
      return matchSearch && matchStatus;
    });

    filteredData.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });

    return filteredData;
  }, [data, searchQuery, filterStatus, sortConfig]);

  const totalPages = Math.ceil(processedData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = processedData.slice(startIndex, startIndex + itemsPerPage);

  const getSortIcon = (columnKey) => {
    if (sortConfig.key !== columnKey) return <FaSort style={{ opacity: 0.3, marginLeft: '4px' }} />;
    return sortConfig.direction === 'asc' 
      ? <FaSortUp style={{ color: colors.primary, marginLeft: '4px' }} /> 
      : <FaSortDown style={{ color: colors.primary, marginLeft: '4px' }} />;
  };

  // Styles
  const thStyle = {
    padding: '12px 16px',
    color: colors.textGrey,
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
    userSelect: 'none',
    transition: 'background-color 0.2s'
  };

  return (
    <MainLayout onLogout={onLogout} activePage="Dashboard" onNavigate={onNavigate}>
      <div style={{ fontFamily: '"Poppins", sans-serif', color: colors.textDark, minHeight: '100%', backgroundColor: colors.background }}>
        
        {/* Header Section */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px'
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '600', color: colors.textDark }}>Persetujuan Penggunaan Aset</h2>
            <p style={{ margin: '4px 0 0', color: colors.textGrey, fontSize: '14px' }}>Kelola permohonan penggunaan aset yang diajukan oleh Teknisi.</p>
          </div>
        </div>

        {/* Filters & Search */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flexGrow: 1, maxWidth: '400px' }}>
            <FaSearch style={{ position: 'absolute', top: '12px', left: '14px', color: colors.textGrey }} />
            <input 
              type="text" 
              placeholder="Cari nama teknisi, nama aset..." 
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              style={{
                width: '100%', padding: '10px 14px 10px 38px', borderRadius: '8px',
                border: `1px solid ${colors.border}`, outline: 'none', fontFamily: '"Poppins", sans-serif',
                fontSize: '14px', backgroundColor: '#FFFFFF', boxShadow: '0 1px 2px rgba(0,0,0,0.01)'
              }}
            />
          </div>
          
          <div style={{ position: 'relative' }}>
            <FaFilter style={{ position: 'absolute', top: '12px', left: '14px', color: colors.textGrey }} />
            <select 
              value={filterStatus} 
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setCurrentPage(1);
              }}
              style={{
                padding: '10px 16px 10px 38px', borderRadius: '8px', border: `1px solid ${colors.border}`,
                outline: 'none', fontFamily: '"Poppins", sans-serif', color: colors.textDark, 
                backgroundColor: '#FFFFFF', fontSize: '14px', cursor: 'pointer', appearance: 'none', minWidth: '160px',
                boxShadow: '0 1px 2px rgba(0,0,0,0.01)'
              }}
            >
              <option value="Semua">Semua Pengajuan</option>
              <option value="Menunggu">Menunggu Persetujuan</option>
              <option value="Disetujui">Telah Disetujui</option>
              <option value="Ditolak">Ditolak</option>
            </select>
          </div>
        </div>

        {/* Card for Table */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '8px',
          padding: '24px',
          border: `1px solid ${colors.border}`,
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
          overflowX: 'auto'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '850px' }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${colors.border}` }}>
                <th style={thStyle} onClick={() => handleSort('namaTeknisi')}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>Nama Teknisi {getSortIcon('namaTeknisi')}</div>
                </th>
                <th style={thStyle} onClick={() => handleSort('namaAset')}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>Nama Aset {getSortIcon('namaAset')}</div>
                </th>
                <th style={thStyle} onClick={() => handleSort('tujuan')}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>Tujuan {getSortIcon('tujuan')}</div>
                </th>
                <th style={thStyle} onClick={() => handleSort('waktuPeminjaman')}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>Waktu Peminjaman {getSortIcon('waktuPeminjaman')}</div>
                </th>
                <th style={{ ...thStyle, cursor: 'default' }}>Status / Aksi</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((item) => (
                <tr key={item.id} style={{ borderBottom: `1px solid ${colors.border}`, transition: 'background-color 0.1s' }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <td style={{ padding: '16px', fontSize: '14px', fontWeight: '500', color: colors.textDark }}>{item.namaTeknisi}</td>
                  <td style={{ padding: '16px', fontSize: '14px', color: colors.textDark }}>{item.namaAset}</td>
                  <td style={{ padding: '16px', fontSize: '14px', color: colors.textGrey }}>{item.tujuan}</td>
                  <td style={{ padding: '16px', fontSize: '13px', color: colors.textGrey, whiteSpace: 'nowrap' }}>{item.waktuPeminjaman}</td>
                  <td style={{ padding: '16px' }}>
                    {item.status === 'Menunggu' ? (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => handleApprove(item.id)}
                          style={{
                            padding: '6px 12px',
                            backgroundColor: colors.primary,
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: '500',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            transition: 'opacity 0.2s',
                            fontFamily: '"Poppins", sans-serif'
                          }}
                          onMouseOver={(e) => e.currentTarget.style.opacity = 0.9}
                          onMouseOut={(e) => e.currentTarget.style.opacity = 1}
                        >
                          <FaCheck /> Setujui
                        </button>
                        <button
                          onClick={() => openRejectModal(item)}
                          style={{
                            padding: '6px 12px',
                            backgroundColor: colors.danger,
                            color: '#FFFFFF',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '12px',
                            fontWeight: '500',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            transition: 'opacity 0.2s',
                            fontFamily: '"Poppins", sans-serif'
                          }}
                          onMouseOver={(e) => e.currentTarget.style.opacity = 0.9}
                          onMouseOut={(e) => e.currentTarget.style.opacity = 1}
                        >
                          <FaTimes /> Tolak
                        </button>
                      </div>
                    ) : (
                      <span style={{
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '600',
                        backgroundColor: item.status === 'Disetujui' ? '#DEF7EC' : '#FEE2E2',
                        color: item.status === 'Disetujui' ? '#03543F' : '#9B1C1C',
                        display: 'inline-block'
                      }}>
                        {item.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {paginatedData.length === 0 && (
                 <tr>
                    <td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: colors.textGrey, fontSize: '14px' }}>
                      Tidak ada permohonan penggunaan yang ditemukan.
                    </td>
                 </tr>
              )}
            </tbody>
          </table>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px', paddingTop: '16px', borderTop: `1px solid ${colors.border}` }}>
              <span style={{ fontSize: '13px', color: colors.textGrey }}>
                Menampilkan <strong style={{color: colors.textDark}}>{startIndex + 1}</strong> - <strong style={{color: colors.textDark}}>{Math.min(startIndex + itemsPerPage, processedData.length)}</strong> dari <strong style={{color: colors.textDark}}>{processedData.length}</strong> permohonan
              </span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button 
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  style={{ 
                    padding: '6px 10px', borderRadius: '6px', border: `1px solid ${colors.border}`, 
                    backgroundColor: currentPage === 1 ? '#F9FAFB' : '#FFFFFF', 
                    color: currentPage === 1 ? '#D1D5DB' : colors.textDark,
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}
                >
                  <FaChevronLeft style={{ fontSize: '12px' }} />
                </button>
                
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    style={{
                      padding: '6px 12px', borderRadius: '6px', 
                      border: `1px solid ${currentPage === i + 1 ? colors.primary : colors.border}`,
                      backgroundColor: currentPage === i + 1 ? colors.primary : '#FFFFFF',
                      color: currentPage === i + 1 ? '#FFFFFF' : colors.textDark,
                      cursor: 'pointer', fontFamily: '"Poppins", sans-serif', fontSize: '13px', fontWeight: '500'
                    }}
                  >
                    {i + 1}
                  </button>
                ))}

                <button 
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  style={{ 
                    padding: '6px 10px', borderRadius: '6px', border: `1px solid ${colors.border}`, 
                    backgroundColor: currentPage === totalPages ? '#F9FAFB' : '#FFFFFF', 
                    color: currentPage === totalPages ? '#D1D5DB' : colors.textDark,
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}
                >
                  <FaChevronRight style={{ fontSize: '12px' }} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Penolakan */}
        {isRejectModalOpen && selectedRequest && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(31, 41, 55, 0.6)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}>
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              padding: '28px',
              width: '100%',
              maxWidth: '480px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: colors.textDark }}>
                  Tolak Pengajuan
                </h3>
                <button
                  onClick={() => setIsRejectModalOpen(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '18px',
                    color: colors.textGrey,
                    cursor: 'pointer',
                    transition: 'color 0.2s'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.color = colors.danger}
                  onMouseOut={(e) => e.currentTarget.style.color = colors.textGrey}
                >
                  <FaTimes />
                </button>
              </div>
              
              <p style={{ fontSize: '14px', color: colors.textGrey, marginBottom: '20px', lineHeight: '1.5' }}>
                Anda akan menolak pengajuan peminjaman <strong>{selectedRequest.namaAset}</strong> oleh <strong>{selectedRequest.namaTeknisi}</strong>. Silakan masukkan catatan penolakan.
              </p>

              <form onSubmit={submitReject}>
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ fontSize: '14px', fontWeight: '600', color: colors.textDark, display: 'block', marginBottom: '8px' }}>
                    Catatan Penolakan
                  </label>
                  <textarea
                    value={catatanPenolakan}
                    onChange={(e) => setCatatanPenolakan(e.target.value)}
                    required
                    placeholder="Contoh: Aset sedang digunakan untuk kegiatan praktikum Lab..."
                    style={{
                      width: '100%',
                      padding: '12px',
                      borderRadius: '8px',
                      border: `1px solid ${colors.border}`,
                      fontSize: '14px',
                      fontFamily: '"Poppins", sans-serif',
                      color: colors.textDark,
                      outline: 'none',
                      minHeight: '100px',
                      resize: 'vertical',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                  <button
                    type="button"
                    onClick={() => setIsRejectModalOpen(false)}
                    style={{
                      padding: '10px 16px',
                      borderRadius: '6px',
                      border: `1px solid ${colors.border}`,
                      backgroundColor: '#FFFFFF',
                      color: colors.textDark,
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '500',
                      fontFamily: '"Poppins", sans-serif',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#FFFFFF'}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: '10px 16px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: colors.danger,
                      color: '#FFFFFF',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: '500',
                      fontFamily: '"Poppins", sans-serif',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#DC2626'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = colors.danger}
                  >
                    <FaPaperPlane /> Kirim Penolakan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default PersetujuanAset;
