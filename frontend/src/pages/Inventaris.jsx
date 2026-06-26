import React, { useState, useEffect, useMemo } from 'react';
import MainLayout from '../layouts/MainLayout';
import { 
  FaChevronLeft, FaChevronRight, FaEye, FaSearch, FaFilter, FaPlus, FaTimes, FaSave, FaEdit, FaTrash
} from 'react-icons/fa';
import axiosInstance from '../api/axiosInstance';

const Inventaris = () => {
  const colors = {
    primary: '#005B70',
    secondary: '#003B4A',
    danger: '#EF4444',
    background: '#F4F7FA',
    textDark: '#1F2937',
    textGrey: '#6B7280',
    border: '#E5E7EB',
  };

  // [Materi Pertemuan 3]: Penggunaan useState untuk menampung List Aset (Array) dari Backend
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // [Materi Pertemuan 3 & 4]: State tambahan untuk menampung Data Master (Kategori dan Laboratorium) untuk dropdown form
  const [kategoris, setKategoris] = useState([]);
  const [laboratoriums, setLaboratoriums] = useState([]);

  // [Materi Pertemuan 4]: useEffect dijalankan setelah Component di-render pertama kali (ComponentDidMount)
  useEffect(() => {
    fetchAsets();
    fetchMasterData();
  }, []);

  const fetchMasterData = async () => {
    try {
      const resKategori = await axiosInstance.get('/kategori');
      const resLab = await axiosInstance.get('/laboratorium');
      setKategoris(resKategori.data.data);
      setLaboratoriums(resLab.data.data);
    } catch (err) {
      console.error("Gagal memuat master data", err);
    }
  };

  const fetchAsets = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/asets');
      if (response.data && response.data.status) {
        // Map data DB ke struktur frontend
        const mappedData = response.data.data.map(item => ({
          id: item.id_aset,
          namaAset: item.nama_aset,
          nomorSeri: item.kode_aset,
          id_kategori: item.id_kategori,
          id_laboratorium: item.id_laboratorium,
          jenis: item.kategori ? item.kategori.nama_kategori : '-',
          lokasi: item.laboratorium ? item.laboratorium.nama_lab : '-',
          status: item.status === 'stok' ? 'Tersedia' : item.status === 'digunakan' ? 'Digunakan' : 'Rusak',
          rawStatus: item.status
        }));
        setData(mappedData);
      } else {
        setError("Gagal memuat data aset.");
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Terjadi kesalahan server");
    } finally {
      setLoading(false);
    }
  };

  // State untuk pencarian
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('Semua');

  // State untuk Modal Tambah/Edit Aset
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentEditingId, setCurrentEditingId] = useState(null);
  const [formData, setFormData] = useState({
    namaAset: '',
    nomorSeri: '',
    id_kategori: '',
    id_laboratorium: '',
    status: 'stok'
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const openAddModal = () => {
    setEditMode(false);
    setCurrentEditingId(null);
    setFormData({
      namaAset: '',
      nomorSeri: '',
      id_kategori: '',
      id_laboratorium: '',
      status: 'stok'
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditMode(true);
    setCurrentEditingId(item.id);
    setFormData({
      namaAset: item.namaAset,
      nomorSeri: item.nomorSeri,
      id_kategori: item.id_kategori,
      id_laboratorium: item.id_laboratorium,
      status: item.rawStatus
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus aset ini?")) {
      try {
        await axiosInstance.delete(`/asets/${id}`);
        fetchAsets();
      } catch (err) {
        alert(err.response?.data?.message || "Gagal menghapus aset");
      }
    }
  };

  const handleSimpan = async (e) => {
    e.preventDefault();
    if (!formData.id_kategori || !formData.id_laboratorium) {
      alert("Harap pilih Kategori dan Laboratorium");
      return;
    }

    try {
      setIsSaving(true);
      const payload = {
        nama_aset: formData.namaAset,
        kode_aset: formData.nomorSeri,
        id_kategori: formData.id_kategori,
        id_laboratorium: formData.id_laboratorium,
        status: formData.status
      };

      if (editMode && currentEditingId) {
        await axiosInstance.put(`/asets/${currentEditingId}`, payload);
      } else {
        await axiosInstance.post('/asets', payload);
      }
      
      setIsModalOpen(false);
      fetchAsets();
    } catch (err) {
      alert(err.response?.data?.message || "Gagal menyimpan data");
    } finally {
      setIsSaving(false);
    }
  };

  // Filter data sebelum pagination
  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchSearch = item.namaAset.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.nomorSeri.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = filterStatus === 'Semua' || item.status === filterStatus;
      return matchSearch && matchStatus;
    });
  }, [data, searchQuery, filterStatus]);

  // Logika Pagination Sesuai Instruksi
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Styles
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

  return (
    <MainLayout>
      <div style={{ fontFamily: '"Poppins", sans-serif', color: colors.textDark, minHeight: '100%', backgroundColor: colors.background }}>
        
        {/* Header Section */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px'
        }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '600', color: colors.textDark }}>Daftar Inventaris Aset</h2>
            <p style={{ margin: '4px 0 0', color: colors.textGrey, fontSize: '14px' }}>Pantau seluruh data dan status aset laboratorium di sini.</p>
          </div>
          <button
            onClick={openAddModal}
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
            <FaPlus /> Tambah Aset Baru
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flexGrow: 1, maxWidth: '400px' }}>
            <FaSearch style={{ position: 'absolute', top: '12px', left: '14px', color: colors.textGrey }} />
            <input 
              type="text" 
              placeholder="Cari nama aset, nomor seri..." 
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
              <option value="Tersedia">Tersedia</option>
              <option value="Digunakan">Digunakan</option>
              <option value="Rusak">Rusak</option>
            </select>
          </div>
        </div>

        {/* Tabel Data (Card Container) */}
        {error && <div style={{ padding: '12px', marginBottom: '16px', backgroundColor: '#FEE2E2', color: colors.danger, borderRadius: '6px' }}>{error}</div>}
        
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '8px',
          padding: '24px',
          border: `1px solid ${colors.border}`,
          boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
          overflowX: 'auto'
        }}>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: colors.textGrey }}>Sedang memuat data...</div>
          ) : (
          <>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '900px' }}>
            <thead>
              <tr>
                <th style={thStyle}>No</th>
                <th style={thStyle}>Nama Aset</th>
                <th style={thStyle}>Nomor Seri</th>
                <th style={thStyle}>Jenis</th>
                <th style={thStyle}>Lokasi</th>
                <th style={thStyle}>Status</th>
                <th style={{ ...thStyle, textAlign: 'center' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.map((item, index) => {
                let statusBg, statusColor;
                if (item.status === 'Tersedia') {
                  statusBg = '#DEF7EC'; statusColor = '#03543F'; // Hijau
                } else if (item.status === 'Digunakan') {
                  statusBg = '#E1EFFE'; statusColor = '#1E429F'; // Biru
                } else {
                  statusBg = '#FEE2E2'; statusColor = colors.danger; // Merah
                }

                return (
                  <tr key={item.id} style={{ transition: 'background-color 0.1s' }}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td style={tdStyle}>{indexOfFirstItem + index + 1}</td>
                    <td style={{ ...tdStyle, fontWeight: '500' }}>{item.namaAset}</td>
                    <td style={{ ...tdStyle, color: colors.textGrey }}>{item.nomorSeri}</td>
                    <td style={tdStyle}>{item.jenis}</td>
                    <td style={{ ...tdStyle, color: colors.textGrey }}>{item.lokasi}</td>
                    <td style={tdStyle}>
                      <span style={{
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '600',
                        backgroundColor: statusBg,
                        color: statusColor,
                        display: 'inline-block'
                      }}>
                        {item.status}
                      </span>
                    </td>
                    <td style={{ ...tdStyle, textAlign: 'center' }}>
                      <button 
                        onClick={() => openEditModal(item)}
                        style={{
                        background: 'none',
                        border: 'none',
                        color: colors.primary,
                        cursor: 'pointer',
                        padding: '6px',
                        borderRadius: '4px',
                        transition: 'background-color 0.2s',
                        fontSize: '16px'
                      }}
                      onMouseOver={(e) => { e.currentTarget.style.backgroundColor = 'rgba(0, 91, 112, 0.1)' }}
                      onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'transparent' }}
                      title="Edit Aset"
                      >
                        <FaEdit />
                      </button>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        style={{
                        background: 'none',
                        border: 'none',
                        color: colors.danger,
                        cursor: 'pointer',
                        padding: '6px',
                        borderRadius: '4px',
                        transition: 'background-color 0.2s',
                        fontSize: '16px',
                        marginLeft: '4px'
                      }}
                      onMouseOver={(e) => { e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)' }}
                      onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'transparent' }}
                      title="Hapus Aset"
                      >
                        <FaTrash />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {currentItems.length === 0 && (
                 <tr>
                    <td colSpan="7" style={{ padding: '32px', textAlign: 'center', color: colors.textGrey, fontSize: '14px' }}>
                      Data aset tidak ditemukan.
                    </td>
                 </tr>
              )}
            </tbody>
          </table>

          {/* Navigasi Pagination */}
          {totalPages > 0 && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginTop: '24px', paddingTop: '16px', borderTop: `1px solid ${colors.border}` }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  style={{ 
                    padding: '8px 14px', borderRadius: '6px', border: `1px solid ${colors.border}`, 
                    backgroundColor: currentPage === 1 ? '#F9FAFB' : '#FFFFFF', 
                    color: currentPage === 1 ? '#D1D5DB' : colors.textDark,
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '500',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => { if(currentPage !== 1) e.currentTarget.style.backgroundColor = '#F3F4F6' }}
                  onMouseOut={(e) => { if(currentPage !== 1) e.currentTarget.style.backgroundColor = '#FFFFFF' }}
                >
                  <FaChevronLeft style={{ fontSize: '10px' }} /> Prev
                </button>
                
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => paginate(i + 1)}
                    style={{
                      width: '36px', height: '36px', borderRadius: '6px', 
                      border: `1px solid ${currentPage === i + 1 ? colors.primary : colors.border}`,
                      backgroundColor: currentPage === i + 1 ? colors.primary : '#FFFFFF',
                      color: currentPage === i + 1 ? '#FFFFFF' : colors.textDark,
                      cursor: 'pointer', fontFamily: '"Poppins", sans-serif', fontSize: '13px', fontWeight: '600',
                      transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}
                    onMouseOver={(e) => { if(currentPage !== i + 1) e.currentTarget.style.backgroundColor = '#F9FAFB' }}
                    onMouseOut={(e) => { if(currentPage !== i + 1) e.currentTarget.style.backgroundColor = '#FFFFFF' }}
                  >
                    {i + 1}
                  </button>
                ))}

                <button 
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  style={{ 
                    padding: '8px 14px', borderRadius: '6px', border: `1px solid ${colors.border}`, 
                    backgroundColor: currentPage === totalPages ? '#F9FAFB' : '#FFFFFF', 
                    color: currentPage === totalPages ? '#D1D5DB' : colors.textDark,
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: '500',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => { if(currentPage !== totalPages) e.currentTarget.style.backgroundColor = '#F3F4F6' }}
                  onMouseOut={(e) => { if(currentPage !== totalPages) e.currentTarget.style.backgroundColor = '#FFFFFF' }}
                >
                  Next <FaChevronRight style={{ fontSize: '10px' }} />
                </button>
              </div>
            </div>
          )}
          </>
          )}
        </div>

        {/* Modal Tambah/Edit Aset */}
        {isModalOpen && (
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
              maxWidth: '500px',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: `1px solid ${colors.border}`, paddingBottom: '16px' }}>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: colors.textDark }}>
                  {editMode ? 'Edit Data Aset' : 'Tambah Aset Baru'}
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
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

              <form onSubmit={handleSimpan}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={labelStyle}>Nama Aset</label>
                  <input
                    type="text"
                    name="namaAset"
                    value={formData.namaAset}
                    onChange={handleInputChange}
                    style={inputStyle}
                    placeholder="Contoh: PC Dell Optiplex 7050"
                    required
                  />
                </div>
                
                <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Nomor Seri</label>
                    <input
                      type="text"
                      name="nomorSeri"
                      value={formData.nomorSeri}
                      onChange={handleInputChange}
                      style={inputStyle}
                      placeholder="Contoh: SN-2026101"
                      required
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Kategori Aset</label>
                    <select
                      name="id_kategori"
                      value={formData.id_kategori}
                      onChange={handleInputChange}
                      style={inputStyle}
                      required
                    >
                      <option value="">-- Pilih Kategori --</option>
                      {kategoris.map(kat => (
                        <option key={kat.id_kategori} value={kat.id_kategori}>{kat.nama_kategori}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Laboratorium</label>
                    <select
                      name="id_laboratorium"
                      value={formData.id_laboratorium}
                      onChange={handleInputChange}
                      style={inputStyle}
                      required
                    >
                      <option value="">-- Pilih Lokasi --</option>
                      {laboratoriums.map(lab => (
                        <option key={lab.id_laboratorium} value={lab.id_laboratorium}>{lab.nama_lab}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Status Awal</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      style={inputStyle}
                    >
                      <option value="stok">Tersedia (Stok)</option>
                      <option value="digunakan">Digunakan</option>
                      <option value="rusak">Rusak</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '16px', borderTop: `1px solid ${colors.border}` }}>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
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
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#004a5c'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = colors.primary}
                  >
                    <FaSave /> Simpan Aset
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

export default Inventaris;
