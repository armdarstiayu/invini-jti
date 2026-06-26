import React, { useState, useEffect, useMemo } from 'react';
import MainLayout from '../layouts/MainLayout';
import { 
  FaChevronLeft, FaChevronRight, FaCheck, FaSearch, FaFilter
} from 'react-icons/fa';
import axiosInstance from '../api/axiosInstance';

const OpnameFisik = ({ onLogout, onNavigate }) => {
  const colors = {
    primary: '#005B70',
    secondary: '#003B4A',
    success: '#10B981',
    background: '#F4F7FA',
    textDark: '#1F2937',
    textGrey: '#6B7280',
    border: '#E5E7EB',
  };

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/opname-fisik');
      if (res.data && res.data.data) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error("Gagal mengambil data opname fisik", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchSearch = item.namaAset?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.nomorSeri?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchSearch;
    });
  }, [data, searchQuery]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleVerifikasi = async (id) => {
    try {
      await axiosInstance.post('/opname-fisik', {
        id_aset: id,
        kondisi_aktual: 'Sesuai'
      });
      fetchData();
      alert('Berhasil memverifikasi aset');
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Gagal memverifikasi aset');
    }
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
    <MainLayout onLogout={onLogout} activePage="Opname Fisik" onNavigate={onNavigate}>
      <div style={{ fontFamily: '"Poppins", sans-serif', color: colors.textDark, minHeight: '100%', backgroundColor: colors.background }}>
        
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '600', color: colors.textDark }}>Verifikasi Opname Fisik</h2>
          <p style={{ margin: '4px 0 0', color: colors.textGrey, fontSize: '14px' }}>Lakukan pengecekan kesesuaian data sistem dengan fisik lapangan.</p>
        </div>

        <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
          <div style={{ position: 'relative', flexGrow: 1, maxWidth: '400px' }}>
            <FaSearch style={{ position: 'absolute', top: '12px', left: '14px', color: colors.textGrey }} />
            <input 
              type="text" 
              placeholder="Cari nama aset, nomor seri..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%', padding: '10px 14px 10px 38px', borderRadius: '8px',
                border: `1px solid ${colors.border}`, outline: 'none', fontFamily: '"Poppins", sans-serif',
                fontSize: '14px', backgroundColor: '#FFFFFF'
              }}
            />
          </div>
        </div>

        <div style={{
          backgroundColor: '#FFFFFF', borderRadius: '8px', padding: '24px',
          border: `1px solid ${colors.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.02)', overflowX: 'auto'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr>
                <th style={thStyle}>No</th>
                <th style={thStyle}>Nama Aset</th>
                <th style={thStyle}>Nomor Seri</th>
                <th style={thStyle}>Lokasi</th>
                <th style={thStyle}>Status Sistem</th>
                <th style={thStyle}>Kondisi Aktual</th>
                <th style={{ ...thStyle, textAlign: 'center' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {currentItems.map((item, index) => (
                <tr key={item.id} style={{ transition: 'background-color 0.1s' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={tdStyle}>{indexOfFirstItem + index + 1}</td>
                  <td style={{ ...tdStyle, fontWeight: '500' }}>{item.namaAset}</td>
                  <td style={{ ...tdStyle, color: colors.textGrey }}>{item.nomorSeri}</td>
                  <td style={{ ...tdStyle, color: colors.textGrey }}>{item.lokasi}</td>
                  <td style={tdStyle}>{item.statusSistem}</td>
                  <td style={tdStyle}>
                    <span style={{
                      padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
                      backgroundColor: item.kondisiAktual === 'Sesuai' ? '#DEF7EC' : '#FEF3C7',
                      color: item.kondisiAktual === 'Sesuai' ? '#03543F' : '#92400E',
                      display: 'inline-block'
                    }}>
                      {item.kondisiAktual}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, textAlign: 'center' }}>
                    {item.kondisiAktual !== 'Sesuai' && (
                      <button 
                        onClick={() => handleVerifikasi(item.id)}
                        style={{
                          background: colors.success, border: 'none', color: '#FFF', cursor: 'pointer',
                          padding: '6px 12px', borderRadius: '4px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px', margin: '0 auto'
                        }}
                      >
                        <FaCheck /> Set Sesuai
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {totalPages > 0 && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  style={{ padding: '8px 14px', borderRadius: '6px', border: `1px solid ${colors.border}`, cursor: currentPage === 1 ? 'not-allowed' : 'pointer', backgroundColor: '#FFF' }}
                >
                  Prev
                </button>
                <button 
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  style={{ padding: '8px 14px', borderRadius: '6px', border: `1px solid ${colors.border}`, cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', backgroundColor: '#FFF' }}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </MainLayout>
  );
};

export default OpnameFisik;
