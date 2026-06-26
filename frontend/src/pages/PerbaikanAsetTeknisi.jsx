import React, { useState } from 'react';
import MainLayout from '../layouts/MainLayout';
import { FaCheck, FaSearch, FaTools } from 'react-icons/fa';
import axiosInstance from '../api/axiosInstance';

const PerbaikanAsetTeknisi = ({ onLogout, onNavigate }) => {
  const colors = {
    primary: '#005B70',
    success: '#10B981',
    info: '#3B82F6',
    warning: '#F5A524',
    background: '#F4F7FA',
    textDark: '#1F2937',
    textGrey: '#6B7280',
    border: '#E5E7EB',
  };

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    fetchLaporan();
  }, []);

  const fetchLaporan = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/laporan-kerusakan');
      if (res.data && res.data.data) {
        const mappedData = res.data.data.map(item => ({
          id: item.id_laporan,
          namaAset: item.aset ? item.aset.nama_aset : 'Unknown',
          jenisKerusakan: item.deskripsi_kerusakan,
          pelapor: item.pelapor ? item.pelapor.name : 'Unknown',
          tanggal: item.tanggal_laporan,
          status: item.status
        }));
        setData(mappedData);
      }
    } catch (err) {
      console.error("Gagal mengambil laporan", err);
    } finally {
      setLoading(false);
    }
  };

  const [searchQuery, setSearchQuery] = useState('');

  const updateStatus = async (id, newStatus) => {
    try {
      await axiosInstance.put(`/laporan-kerusakan/${id}/status`, { status: newStatus });
      fetchLaporan(); // Refresh data
    } catch (err) {
      alert(err.response?.data?.message || "Gagal memperbarui status");
    }
  };

  const filteredData = data.filter(item => 
    item.namaAset.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <MainLayout onLogout={onLogout} activePage="Perbaikan Aset" onNavigate={onNavigate}>
      <div style={{ fontFamily: '"Poppins", sans-serif', color: colors.textDark, minHeight: '100%', backgroundColor: colors.background }}>
        
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '600', color: colors.textDark }}>Daftar Perbaikan Aset</h2>
          <p style={{ margin: '4px 0 0', color: colors.textGrey, fontSize: '14px' }}>Tindak lanjuti laporan kerusakan dari PIC.</p>
        </div>

        <div style={{ position: 'relative', maxWidth: '400px', marginBottom: '16px' }}>
          <FaSearch style={{ position: 'absolute', top: '12px', left: '14px', color: colors.textGrey }} />
          <input 
            type="text" 
            placeholder="Cari nama aset..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '10px 14px 10px 38px', borderRadius: '8px', border: `1px solid ${colors.border}`, outline: 'none' }}
          />
        </div>

        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '8px', padding: '24px', border: `1px solid ${colors.border}` }}>
          {loading ? (
             <div style={{ padding: '20px', textAlign: 'center' }}>Memuat laporan...</div>
          ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${colors.border}` }}>
                <th style={{ padding: '12px' }}>Aset</th>
                <th style={{ padding: '12px' }}>Kerusakan</th>
                <th style={{ padding: '12px' }}>Pelapor</th>
                <th style={{ padding: '12px' }}>Tanggal</th>
                <th style={{ padding: '12px' }}>Status</th>
                <th style={{ padding: '12px', textAlign: 'center' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map(item => (
                <tr key={item.id} style={{ borderBottom: `1px solid ${colors.border}` }}>
                  <td style={{ padding: '12px' }}>{item.namaAset}</td>
                  <td style={{ padding: '12px' }}>{item.jenisKerusakan}</td>
                  <td style={{ padding: '12px' }}>{item.pelapor}</td>
                  <td style={{ padding: '12px' }}>{item.tanggal}</td>
                  <td style={{ padding: '12px' }}>
                    <span style={{
                      padding: '4px 8px', borderRadius: '12px', fontSize: '12px',
                      backgroundColor: item.status === 'selesai' ? '#DEF7EC' : item.status === 'diproses' ? '#E1EFFE' : '#FEF3C7',
                      color: item.status === 'selesai' ? '#03543F' : item.status === 'diproses' ? '#1E429F' : '#92400E'
                    }}>
                      {item.status === 'menunggu' ? 'Menunggu Teknisi' : item.status === 'diproses' ? 'Dalam Perbaikan' : 'Selesai'}
                    </span>
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    {item.status === 'menunggu' && (
                      <button onClick={() => updateStatus(item.id, 'diproses')} style={{ background: colors.info, color: '#FFF', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <FaTools /> Proses
                      </button>
                    )}
                    {item.status === 'diproses' && (
                      <button onClick={() => updateStatus(item.id, 'selesai')} style={{ background: colors.success, color: '#FFF', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <FaCheck /> Selesai
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '20px', color: colors.textGrey }}>Belum ada laporan kerusakan.</td>
                </tr>
              )}
            </tbody>
          </table>
          )}
        </div>

      </div>
    </MainLayout>
  );
};

export default PerbaikanAsetTeknisi;
