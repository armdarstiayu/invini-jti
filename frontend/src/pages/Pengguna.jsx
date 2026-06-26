import React, { useState, useEffect, useMemo } from 'react';
import MainLayout from '../layouts/MainLayout';
import { 
  FaSearch, FaFilter, FaPlus, FaTimes, FaSave, FaUserEdit, FaTrashAlt
} from 'react-icons/fa';
import axiosInstance from '../api/axiosInstance';

export default function Pengguna({ onLogout, onNavigate }) {
  const colors = {
    primary: '#005B78',
    secondary: '#00384A',
    danger: '#EF4444',
    success: '#10B981',
    warning: '#F5A524',
    background: '#F4F7FA',
    textDark: '#1F2937',
    textGrey: '#6B7280',
    border: '#E5E7EB',
  };

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('Semua');
  const [filterStatus, setFilterStatus] = useState('Semua');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('tambah'); // 'tambah' atau 'edit'
  const [formData, setFormData] = useState({
    id: null,
    nama: '',
    email: '',
    password: '',
    role: 'PIC_Lab',
    status: 'Aktif'
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/users');
      if (res.data && res.data.data) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error("Gagal mengambil data pengguna", err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleOpenModal = (mode, user = null) => {
    setModalMode(mode);
    if (mode === 'edit' && user) {
      setFormData({
        ...user,
        password: '' // Don't show existing password
      });
    } else {
      setFormData({
        id: null,
        nama: '',
        email: '',
        password: '',
        role: 'PIC_Lab',
        status: 'Aktif'
      });
    }
    setIsModalOpen(true);
  };

  const handleSimpan = async (e) => {
    e.preventDefault();
    try {
      if (modalMode === 'tambah') {
        await axiosInstance.post('/users', formData);
        alert('Pengguna berhasil ditambahkan!');
      } else {
        const payload = { ...formData };
        if (!payload.password) {
            delete payload.password;
        }
        await axiosInstance.put(`/users/${formData.id}`, payload);
        alert('Pengguna berhasil diperbarui!');
      }
      setIsModalOpen(false);
      fetchUsers(); // Refresh data
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan data pengguna');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus pengguna ini?')) {
      try {
        await axiosInstance.delete(`/users/${id}`);
        alert('Pengguna berhasil dihapus!');
        fetchUsers(); // Refresh data
      } catch (err) {
        alert(err.response?.data?.message || 'Gagal menghapus pengguna');
      }
    }
  };

  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchSearch = item.nama.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.email.toLowerCase().includes(searchQuery.toLowerCase());
      // Case insensitive match for role
      const matchRole = filterRole === 'Semua' || item.role.toLowerCase() === filterRole.toLowerCase() || (filterRole === 'PIC_Lab' && item.role === 'pic');
      const matchStatus = filterStatus === 'Semua' || item.status === filterStatus;
      return matchSearch && matchRole && matchStatus;
    });
  }, [data, searchQuery, filterRole, filterStatus]);

  // Styles
  const thStyle = {
    padding: '12px 16px', color: colors.textGrey, fontWeight: '600',
    fontSize: '14px', borderBottom: `2px solid ${colors.border}`, whiteSpace: 'nowrap'
  };
  const tdStyle = {
    padding: '16px', fontSize: '14px', color: colors.textDark, borderBottom: `1px solid ${colors.border}`
  };
  const inputStyle = {
    width: '100%', padding: '10px 12px', borderRadius: '6px', border: `1px solid ${colors.border}`,
    fontSize: '14px', fontFamily: '"Poppins", sans-serif', color: colors.textDark,
    outline: 'none', boxSizing: 'border-box', marginTop: '6px'
  };
  const labelStyle = {
    fontSize: '14px', fontWeight: '600', color: colors.textDark, display: 'block', marginBottom: '2px'
  };

  return (
    <MainLayout onLogout={onLogout} activePage="Pengguna" onNavigate={onNavigate}>
      <div style={{ fontFamily: '"Poppins", sans-serif', color: colors.textDark, minHeight: '100%', backgroundColor: colors.background }}>
        
        {/* Header Section */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '600', color: colors.textDark }}>Manajemen Pengguna</h2>
            <p style={{ margin: '4px 0 0', color: colors.textGrey, fontSize: '14px' }}>Kelola akses dan data pengguna sistem Invini-JTI.</p>
          </div>
          <button
            onClick={() => handleOpenModal('tambah')}
            style={{
              backgroundColor: colors.primary, color: '#FFFFFF', border: 'none', padding: '10px 16px',
              borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px',
              fontSize: '14px', fontWeight: '500', fontFamily: '"Poppins", sans-serif', boxShadow: '0 2px 4px rgba(0, 91, 120, 0.2)'
            }}
          >
            <FaPlus /> Tambah Pengguna
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flexGrow: 1, maxWidth: '350px' }}>
            <FaSearch style={{ position: 'absolute', top: '12px', left: '14px', color: colors.textGrey }} />
            <input 
              type="text" placeholder="Cari nama atau email..." value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%', padding: '10px 14px 10px 38px', borderRadius: '8px', border: `1px solid ${colors.border}`,
                outline: 'none', fontFamily: '"Poppins", sans-serif', fontSize: '14px', boxSizing: 'border-box'
              }}
            />
          </div>
          
          <div style={{ position: 'relative' }}>
            <FaFilter style={{ position: 'absolute', top: '12px', left: '14px', color: colors.textGrey }} />
            <select 
              value={filterRole} onChange={(e) => setFilterRole(e.target.value)}
              style={{
                padding: '10px 16px 10px 38px', borderRadius: '8px', border: `1px solid ${colors.border}`,
                outline: 'none', fontFamily: '"Poppins", sans-serif', color: colors.textDark, backgroundColor: '#FFFFFF',
                fontSize: '14px', cursor: 'pointer', appearance: 'none', minWidth: '160px'
              }}
            >
              <option value="Semua">Semua Role</option>
              <option value="Admin">Admin</option>
              <option value="Kajur">Kajur</option>
              <option value="Kalab">Kalab</option>
              <option value="PIC_Lab">PIC Lab</option>
              <option value="Teknisi">Teknisi</option>
            </select>
          </div>

          <div style={{ position: 'relative' }}>
            <FaFilter style={{ position: 'absolute', top: '12px', left: '14px', color: colors.textGrey }} />
            <select 
              value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
              style={{
                padding: '10px 16px 10px 38px', borderRadius: '8px', border: `1px solid ${colors.border}`,
                outline: 'none', fontFamily: '"Poppins", sans-serif', color: colors.textDark, backgroundColor: '#FFFFFF',
                fontSize: '14px', cursor: 'pointer', appearance: 'none', minWidth: '160px'
              }}
            >
              <option value="Semua">Semua Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>
          </div>
        </div>

        {/* Tabel Data */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', padding: '24px', border: `1px solid ${colors.border}`, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr>
                <th style={thStyle}>No</th>
                <th style={thStyle}>Nama Lengkap</th>
                <th style={thStyle}>Email</th>
                <th style={thStyle}>Role</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Terakhir Login</th>
                <th style={{ ...thStyle, textAlign: 'center' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((item, index) => (
                <tr key={item.id} style={{ transition: 'background-color 0.1s' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={tdStyle}>{index + 1}</td>
                  <td style={{ ...tdStyle, fontWeight: '500' }}>{item.nama}</td>
                  <td style={{ ...tdStyle, color: colors.textGrey }}>{item.email}</td>
                  <td style={tdStyle}>
                    <span style={{
                      padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600',
                      backgroundColor: `${colors.primary}15`, color: colors.primary, display: 'inline-block'
                    }}>
                      {item.role}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <span style={{
                      padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600',
                      backgroundColor: item.status === 'Aktif' ? '#DEF7EC' : '#FEE2E2',
                      color: item.status === 'Aktif' ? '#03543F' : colors.danger,
                      display: 'inline-block'
                    }}>
                      {item.status}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, color: colors.textGrey }}>{item.terakhirLogin}</td>
                  <td style={{ ...tdStyle, textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                      <button onClick={() => handleOpenModal('edit', item)} style={{ background: 'none', border: 'none', color: colors.info, cursor: 'pointer', fontSize: '16px' }} title="Edit Pengguna">
                        <FaUserEdit />
                      </button>
                      <button onClick={() => handleDelete(item.id)} style={{ background: 'none', border: 'none', color: colors.danger, cursor: 'pointer', fontSize: '16px' }} title="Hapus Pengguna">
                        <FaTrashAlt />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                 <tr>
                    <td colSpan="7" style={{ padding: '32px', textAlign: 'center', color: colors.textGrey, fontSize: '14px' }}>Data pengguna tidak ditemukan.</td>
                 </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Modal Tambah/Edit */}
        {isModalOpen && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(31, 41, 55, 0.6)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '12px', padding: '28px', width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: `1px solid ${colors.border}`, paddingBottom: '16px' }}>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: colors.textDark }}>
                  {modalMode === 'tambah' ? 'Tambah Pengguna Baru' : 'Edit Pengguna'}
                </h3>
                <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '18px', color: colors.textGrey, cursor: 'pointer' }}><FaTimes /></button>
              </div>

              <form onSubmit={handleSimpan}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={labelStyle}>Nama Lengkap</label>
                  <input type="text" name="nama" value={formData.nama} onChange={handleInputChange} style={inputStyle} placeholder="Contoh: Budi Santoso" required />
                </div>
                
                <div style={{ marginBottom: '16px' }}>
                  <label style={labelStyle}>Email</label>
                  <input type="email" name="email" value={formData.email} onChange={handleInputChange} style={inputStyle} placeholder="Contoh: budi@jti.polinema.ac.id" required />
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={labelStyle}>{modalMode === 'tambah' ? 'Password Sementara' : 'Password Baru (Opsional)'}</label>
                  <input type="password" name="password" value={formData.password} onChange={handleInputChange} style={inputStyle} placeholder={modalMode === 'tambah' ? 'Masukkan password' : 'Kosongkan jika tidak ingin mengubah'} required={modalMode === 'tambah'} />
                  {modalMode === 'tambah' && <span style={{ fontSize: '11px', color: colors.textGrey }}>Password dapat diubah oleh pengguna nanti.</span>}
                </div>

                <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Role</label>
                    <select name="role" value={formData.role} onChange={handleInputChange} style={inputStyle} required>
                      <option value="Admin">Admin</option>
                      <option value="Kajur">Kajur</option>
                      <option value="Kalab">Kalab</option>
                      <option value="PIC_Lab">PIC Lab</option>
                      <option value="Teknisi">Teknisi</option>
                    </select>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={labelStyle}>Status</label>
                    <select name="status" value={formData.status} onChange={handleInputChange} style={inputStyle}>
                      <option value="Aktif">Aktif</option>
                      <option value="Nonaktif">Nonaktif</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '16px', borderTop: `1px solid ${colors.border}` }}>
                  <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '10px 16px', borderRadius: '6px', border: `1px solid ${colors.border}`, backgroundColor: '#FFFFFF', color: colors.textDark, cursor: 'pointer', fontSize: '14px', fontWeight: '500', fontFamily: '"Poppins", sans-serif' }}>
                    Batal
                  </button>
                  <button type="submit" style={{ padding: '10px 16px', borderRadius: '6px', border: 'none', backgroundColor: colors.primary, color: '#FFFFFF', cursor: 'pointer', fontSize: '14px', fontWeight: '500', fontFamily: '"Poppins", sans-serif', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FaSave /> Simpan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </MainLayout>
  );
}
