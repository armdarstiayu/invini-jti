import React, { useState, useEffect, useMemo } from 'react';
import MainLayout from '../layouts/MainLayout';
import { 
  FaPlus, FaTimes, FaSave, FaSearch, FaFilter, 
  FaSort, FaSortUp, FaSortDown, FaChevronLeft, FaChevronRight 
} from 'react-icons/fa';
import axiosInstance from '../api/axiosInstance';

const PenggunaanAset = ({ onLogout, onNavigate }) => {
  const colors = {
    primary: '#005B70',
    secondary: '#003B4A',
    danger: '#EF4444',
    background: '#F4F7FA',
    textDark: '#1F2937',
    textGrey: '#6B7280',
    border: '#E5E7EB',
  };

  const [data, setData] = useState([]);
  const [asets, setAsets] = useState([]);
  const [loading, setLoading] = useState(true);

  // States untuk Filter, Sort & Pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [sortConfig, setSortConfig] = useState({ key: 'tanggal_mulai', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // State untuk Modal Form
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    id_aset: '',
    namaPeminjam: '', 
    tujuan_penggunaan: '',
    tanggal_mulai: '',
    tanggal_selesai: '',
    keperluan: '',
    keterangan: ''
  });

  useEffect(() => {
    fetchData();
    fetchOptions();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/penggunaan-aset');
      if (res.data && res.data.data) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error("Gagal mengambil data penggunaan", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchOptions = async () => {
    try {
      const res = await axiosInstance.get('/asets');
      if (res.data && res.data.data) {
        setAsets(res.data.data);
      }
    } catch (err) {
      console.error("Gagal mengambil data aset", err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSimpan = async (e) => {
    e.preventDefault();
    try {
      await axiosInstance.post('/penggunaan-aset', formData);
      alert('Penggunaan aset berhasil diajukan!');
      setIsModalOpen(false);
      setFormData({
        id_aset: '', namaPeminjam: '', tujuan_penggunaan: '',
        tanggal_mulai: '', tanggal_selesai: '', keperluan: '', keterangan: ''
      });
      fetchData(); 
      setCurrentPage(1);
      setSortConfig({ key: 'tanggal_mulai', direction: 'desc' });
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal mengajukan penggunaan aset');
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
        item.namaAset.toLowerCase().includes(searchQuery.toLowerCase()) || 
        item.peminjam.toLowerCase().includes(searchQuery.toLowerCase());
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
  const inputStyle = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '6px',
    border: `1px solid ${colors.border}`,
    fontSize: '14px',
    fontFamily: '"Poppins", sans-serif',
    color: colors.textDark,
    outline: 'none',
    boxSizing: 'border-box',
    marginTop: '6px',
    transition: 'border-color 0.2s',
  };

  const labelStyle = {
    fontSize: '14px',
    fontWeight: '600',
    color: colors.textDark,
    display: 'block',
    marginBottom: '2px'
  };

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
    <MainLayout onLogout={onLogout} activePage="Penggunaan" onNavigate={onNavigate}>
      <div style={{ fontFamily: '"Poppins", sans-serif', color: colors.textDark, minHeight: '100%', backgroundColor: colors.background }}>
        
        {/* Header Section */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px'
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '600', color: colors.textDark }}>Penggunaan Aset</h2>
            <p style={{ margin: '4px 0 0', color: colors.textGrey, fontSize: '14px' }}>Kelola daftar pencatatan peminjaman dan penggunaan aset.</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            style={{
              backgroundColor: colors.primary,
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
              boxShadow: '0 2px 4px rgba(0, 91, 112, 0.2)'
            }}
            onMouseOver={(e) => e.currentTarget.style.opacity = 0.9}
            onMouseOut={(e) => e.currentTarget.style.opacity = 1}
          >
            <FaPlus /> Tambah Penggunaan
          </button>
        </div>

        {/* Filters & Search */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flexGrow: 1, maxWidth: '400px' }}>
            <FaSearch style={{ position: 'absolute', top: '12px', left: '14px', color: colors.textGrey }} />
            <input 
              type="text" 
              placeholder="Cari nama aset, peminjam..." 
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
              <option value="Semua">Semua Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Selesai">Selesai</option>
              <option value="Menunggu">Menunggu</option>
              <option value="Terlambat">Terlambat</option>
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
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${colors.border}` }}>
                <th style={thStyle} onClick={() => handleSort('namaAset')}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>Nama Aset {getSortIcon('namaAset')}</div>
                </th>
                <th style={thStyle} onClick={() => handleSort('peminjam')}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>Peminjam {getSortIcon('peminjam')}</div>
                </th>
                <th style={thStyle} onClick={() => handleSort('tanggalMulai')}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>Tanggal Mulai {getSortIcon('tanggalMulai')}</div>
                </th>
                <th style={thStyle} onClick={() => handleSort('estimasiSelesai')}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>Estimasi Selesai {getSortIcon('estimasiSelesai')}</div>
                </th>
                <th style={thStyle} onClick={() => handleSort('status')}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>Status {getSortIcon('status')}</div>
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((item) => {
                let statusBg, statusColor;
                switch (item.status) {
                  case 'Selesai':
                    statusBg = '#DEF7EC'; statusColor = '#03543F'; break;
                  case 'Aktif':
                    statusBg = '#E1EFFE'; statusColor = '#1E429F'; break;
                  case 'Terlambat':
                    statusBg = '#FDE8E8'; statusColor = '#9B1C1C'; break;
                  default: // Menunggu
                    statusBg = '#FEF3C7'; statusColor = '#92400E'; break;
                }

                return (
                  <tr key={item.id} style={{ borderBottom: `1px solid ${colors.border}`, transition: 'background-color 0.1s' }}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td style={{ padding: '16px', fontSize: '14px', fontWeight: '500', color: colors.textDark }}>{item.namaAset}</td>
                    <td style={{ padding: '16px', fontSize: '14px', color: colors.textDark }}>{item.peminjam}</td>
                    <td style={{ padding: '16px', fontSize: '14px', color: colors.textGrey }}>{item.tanggalMulai}</td>
                    <td style={{ padding: '16px', fontSize: '14px', color: colors.textGrey }}>{item.estimasiSelesai}</td>
                    <td style={{ padding: '16px', fontSize: '14px' }}>
                      <span style={{
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '600',
                        backgroundColor: statusBg,
                        color: statusColor
                      }}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {paginatedData.length === 0 && (
                 <tr>
                    <td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: colors.textGrey, fontSize: '14px' }}>
                      Data penggunaan tidak ditemukan.
                    </td>
                 </tr>
              )}
            </tbody>
          </table>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px', paddingTop: '16px', borderTop: `1px solid ${colors.border}` }}>
              <span style={{ fontSize: '13px', color: colors.textGrey }}>
                Menampilkan <strong style={{color: colors.textDark}}>{startIndex + 1}</strong> - <strong style={{color: colors.textDark}}>{Math.min(startIndex + itemsPerPage, processedData.length)}</strong> dari <strong style={{color: colors.textDark}}>{processedData.length}</strong> data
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

        {/* Modal Overlay */}
        {isModalOpen && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(31, 41, 55, 0.5)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}>
            {/* Modal Content */}
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              padding: '28px',
              width: '100%',
              maxWidth: '600px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: `1px solid ${colors.border}`, paddingBottom: '16px' }}>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: colors.textDark }}>Tambah Penggunaan Aset</h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  style={{
                    background: 'rgba(243, 244, 246, 0.8)',
                    border: 'none',
                    fontSize: '16px',
                    color: colors.textGrey,
                    cursor: 'pointer',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.color = colors.danger;
                    e.currentTarget.style.background = '#FEE2E2';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.color = colors.textGrey;
                    e.currentTarget.style.background = 'rgba(243, 244, 246, 0.8)';
                  }}
                >
                  <FaTimes />
                </button>
              </div>

              <form onSubmit={handleSimpan}>
                <div style={{ marginBottom: '18px' }}>
                  <label style={labelStyle}>Pilih Aset</label>
                  <select
                    name="id_aset"
                    value={formData.id_aset}
                    onChange={handleInputChange}
                    style={inputStyle}
                    required
                  >
                    <option value="">-- Pilih Aset --</option>
                    {asets.map(aset => (
                      <option key={aset.id_aset} value={aset.id_aset}>{aset.nama_aset}</option>
                    ))}
                  </select>
                </div>
                
                <div style={{ display: 'flex', gap: '16px', marginBottom: '18px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Nama Peminjam</label>
                    <input
                      type="text"
                      name="namaPeminjam"
                      value={formData.namaPeminjam}
                      onChange={handleInputChange}
                      style={inputStyle}
                      placeholder="Terisi otomatis oleh sistem"
                      disabled
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Tujuan Penggunaan</label>
                    <input
                      type="text"
                      name="tujuan_penggunaan"
                      value={formData.tujuan_penggunaan}
                      onChange={handleInputChange}
                      style={inputStyle}
                      placeholder="Contoh: Lab Jaringan, Event"
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '16px', marginBottom: '18px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Tanggal Mulai</label>
                    <input
                      type="date"
                      name="tanggal_mulai"
                      value={formData.tanggal_mulai}
                      onChange={handleInputChange}
                      style={inputStyle}
                      required
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Estimasi Selesai</label>
                    <input
                      type="date"
                      name="tanggal_selesai"
                      value={formData.tanggal_selesai}
                      onChange={handleInputChange}
                      style={inputStyle}
                      required
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '18px' }}>
                  <label style={labelStyle}>Keperluan</label>
                  <input
                    type="text"
                    name="keperluan"
                    value={formData.keperluan}
                    onChange={handleInputChange}
                    style={inputStyle}
                    placeholder="Contoh: Praktikum Jaringan Dasar"
                    required
                  />
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <label style={labelStyle}>Keterangan Tambahan</label>
                  <textarea
                    name="keterangan"
                    value={formData.keterangan}
                    onChange={handleInputChange}
                    style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }}
                    placeholder="Catatan kondisi awal barang, detail kelengkapan..."
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '32px', paddingTop: '16px', borderTop: `1px solid ${colors.border}` }}>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    style={{
                      padding: '10px 18px',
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
                      padding: '10px 18px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: colors.primary,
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
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#004A5C'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = colors.primary}
                  >
                    <FaSave /> Simpan Penggunaan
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

export default PenggunaanAset;
