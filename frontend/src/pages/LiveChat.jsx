import React, { useState, useRef, useEffect } from 'react';
import {
  FaPaperPlane,
  FaCommentDots,
  FaUsers,
  FaCircle,
  FaCheckDouble,
  FaCheck,
} from 'react-icons/fa';
import MainLayout from '../layouts/MainLayout';
import axiosInstance from '../api/axiosInstance';
import useAuthStore from '../store/useAuthStore';
import { initEcho } from '../api/echo';

// ─── Color Palette (matches Dashboard.jsx) ───────────────────────────────────
const C = {
  primary: '#005B78',
  secondary: '#00384A',
  success: '#10B981',
  warning: '#F5A524',
  danger: '#EF4444',
  info: '#3B82F6',
  bg: '#F4F7FA',
  white: '#FFFFFF',
  textDark: '#1F2937',
  textGrey: '#6B7280',
  border: '#E5E7EB',
};

// ─── Avatar Component ─────────────────────────────────────────────────────────
function Avatar({ initials, color, size = 40 }) {
  return (
    <div style={{ position: 'relative', flexShrink: 0 }}>
      <div style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: `linear-gradient(135deg, ${color}, ${color}CC)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        fontWeight: 700,
        fontSize: size * 0.33,
        fontFamily: "'Poppins', sans-serif",
        letterSpacing: '0.5px',
        boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
      }}>
        {initials}
      </div>
    </div>
  );
}

// ─── Utility function for Avatar Colors ─────────────────────────────────────────
const getAvatarColor = (name) => {
  const colors = ['#005B78', '#7C3AED', '#F5A524', '#0891B2', '#BE185D', '#10B981', '#3B82F6'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

// ─── Message Bubble ────────────────────────────────────────────────────────────
function Bubble({ msg, isMe }) {
  const initials = msg.sender_name ? msg.sender_name.substring(0, 2).toUpperCase() : '??';
  const avatarColor = getAvatarColor(msg.sender_name || 'Unknown');

  return (
    <div style={{
      display: 'flex',
      justifyContent: isMe ? 'flex-end' : 'flex-start',
      marginBottom: '16px',
      gap: '12px',
      padding: '0 8px',
      animation: 'fadeInUp 0.3s ease-out forwards',
    }}>
      <style>
        {`
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>

      {!isMe && <Avatar initials={initials} color={avatarColor} size={36} />}

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', maxWidth: '70%' }}>
        {!isMe && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px', marginLeft: '2px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: C.secondary }}>
              {msg.sender_name}
            </span>
            <span style={{ fontSize: '11px', color: C.textGrey, backgroundColor: C.bg, padding: '2px 6px', borderRadius: '4px' }}>
              {msg.sender_role}
            </span>
          </div>
        )}

        <div style={{
          padding: '12px 16px',
          borderRadius: isMe ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
          backgroundColor: isMe ? C.primary : C.white,
          color: isMe ? '#fff' : C.textDark,
          fontSize: '14px',
          lineHeight: '1.5',
          boxShadow: isMe
            ? '0 4px 12px rgba(0,91,120,0.2)'
            : '0 2px 8px rgba(0,0,0,0.06)',
          border: isMe ? 'none' : `1px solid ${C.border}`,
          fontFamily: "'Poppins', sans-serif",
          position: 'relative',
        }}>
          {msg.text}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '4px',
            marginTop: '6px',
          }}>
            <span style={{
              fontSize: '10.5px',
              color: isMe ? 'rgba(255,255,255,0.7)' : C.textGrey,
            }}>
              {msg.time}
            </span>
            {isMe && (
              <span style={{ fontSize: '12px', color: msg.read ? '#93C5FD' : 'rgba(255,255,255,0.5)' }}>
                <FaCheck />
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function LiveChat({ onLogout, onNavigate }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);
  const user = useAuthStore(state => state.user);

  useEffect(() => {
    fetchGroupMessages();

    if (user && user.id) {
      const echo = initEcho();
      
      const channel = echo.private(`group.chat`);
      channel.listen('.message.sent', (e) => {
         // Do not append if I am the sender, since I already appended optimistically (or via fetch on success)
         // Actually, to avoid duplicates, we check if the sender is not me
         if (e.message.id_pengirim !== user.id) {
           const newMsg = {
             id: e.message.id_chat,
             text: e.message.pesan,
             sender: 'them',
             sender_name: e.message.pengirim?.name || 'Unknown',
             sender_role: e.message.pengirim?.role || '',
             time: new Date(e.message.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
             read: false,
           };
           
           setMessages(prev => [...prev, newMsg]);
         }
      });

      return () => {
        echo.leaveChannel(`group.chat`);
      };
    }
  }, [user]);

  const fetchGroupMessages = async () => {
    try {
      const res = await axiosInstance.get('/chat/group');
      if (res.data && res.data.data) {
        setMessages(res.data.data);
      }
    } catch (err) {
      console.error("Gagal mengambil pesan grup", err);
    }
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;

    // Optimistic update
    const tempId = Date.now();
    const newMsg = {
      id: tempId,
      sender: 'me',
      text,
      sender_name: user?.name,
      sender_role: user?.role,
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      read: false,
    };
    
    setMessages(prev => [...prev, newMsg]);
    setInput('');

    try {
      await axiosInstance.post('/chat', {
        pesan: text
      });
      // Optionally fetch again to sync IDs, but listening to own messages or not, we just let it be.
    } catch (err) {
      console.error("Gagal mengirim pesan", err);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  return (
    <MainLayout onLogout={onLogout} activePage="Live Chat" onNavigate={onNavigate}>
      <div style={{ fontFamily: "'Poppins', sans-serif", height: 'calc(100vh - 48px)', display: 'flex', flexDirection: 'column' }}>

        {/* ── Page Header ── */}
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: 700, color: C.secondary, margin: 0, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FaCommentDots style={{ color: C.primary }} /> Group Live Chat
          </h2>
          <p style={{ fontSize: '13px', color: C.textGrey, margin: 0 }}>
            Ruang komunikasi koordinasi langsung antara seluruh PIC dan Teknisi Laboratorium JTI.
          </p>
        </div>

        {/* ── Chat Container ── */}
        <div style={{
          display: 'flex',
          flex: 1,
          flexDirection: 'column',
          backgroundColor: C.white,
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(0,0,0,0.06)',
          border: `1px solid ${C.border}`,
          minHeight: 0,
          height: '75vh',
          position: 'relative'
        }}>

          {/* ────────── CHAT HEADER ────────── */}
          <div style={{
            padding: '20px 24px',
            borderBottom: `1px solid ${C.border}`,
            backgroundColor: '#FAFAFA',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{
                width: 48, height: 48, borderRadius: '50%',
                background: `linear-gradient(135deg, ${C.primary}, #0ea5e9)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', fontSize: '20px',
                boxShadow: '0 4px 10px rgba(0,91,120,0.2)'
              }}>
                <FaUsers />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: C.secondary, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  Laboratorium JTI Team
                  <span style={{ fontSize: '11px', fontWeight: 500, backgroundColor: '#E0F2FE', color: '#0369A1', padding: '2px 8px', borderRadius: '12px' }}>
                    Group Chat
                  </span>
                </h3>
                <div style={{ fontSize: '12px', color: C.textGrey, marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <FaCircle style={{ color: C.success, fontSize: '8px' }} />
                  Selalu aktif untuk PIC dan Teknisi
                </div>
              </div>
            </div>
          </div>

          {/* ────────── CHAT AREA ────────── */}
          <div style={{
            flex: 1,
            backgroundColor: '#F8FAFC',
            overflowY: 'auto',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
          }}>
            {/* Announcement Bubble */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
              <span style={{
                backgroundColor: '#E2E8F0',
                color: '#475569',
                fontSize: '11.5px',
                padding: '6px 16px',
                borderRadius: '20px',
                fontWeight: 500,
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
              }}>
                Hari Ini, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>

            <div style={{
              backgroundColor: 'rgba(59, 130, 246, 0.08)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              borderRadius: '8px',
              padding: '10px 16px',
              marginBottom: '24px',
              fontSize: '12.5px',
              color: '#1E40AF',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              alignSelf: 'center',
              maxWidth: '80%',
              textAlign: 'center'
            }}>
              <FaUsers /> Percakapan ini tergabung antara PIC Laboratorium dan Teknisi untuk koordinasi.
            </div>

            {messages.length === 0 ? (
               <div style={{ textAlign: 'center', color: C.textGrey, marginTop: '40px', fontSize: '14px' }}>
                 Belum ada pesan di grup ini. Mulai percakapan sekarang!
               </div>
            ) : (
              messages.map((msg, index) => (
                <Bubble key={msg.id || index} msg={msg} isMe={msg.sender === 'me'} />
              ))
            )}
            <div ref={bottomRef} />
          </div>

          {/* ────────── INPUT AREA ────────── */}
          <div style={{
            padding: '20px 24px',
            backgroundColor: C.white,
            borderTop: `1px solid ${C.border}`,
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#F1F5F9',
              borderRadius: '24px',
              padding: '8px 16px',
              border: '1px solid transparent',
              transition: 'all 0.3s',
              ':focusWithin': {
                border: `1px solid ${C.primary}`,
                backgroundColor: C.white,
                boxShadow: '0 0 0 4px rgba(0,91,120,0.1)'
              }
            }}>
              <input
                type="text"
                placeholder="Ketik pesan koordinasi..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                style={{
                  flex: 1,
                  border: 'none',
                  background: 'transparent',
                  padding: '8px',
                  fontSize: '14.5px',
                  outline: 'none',
                  fontFamily: "'Poppins', sans-serif",
                  color: C.textDark,
                }}
              />
              
              <button
                onClick={handleSend}
                disabled={!input.trim()}
                style={{
                  background: input.trim() ? C.primary : '#CBD5E1',
                  border: 'none',
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  cursor: input.trim() ? 'pointer' : 'not-allowed',
                  transition: 'all 0.3s',
                  boxShadow: input.trim() ? '0 4px 10px rgba(0,91,120,0.3)' : 'none',
                  marginLeft: '8px'
                }}
              >
                <FaPaperPlane style={{ fontSize: '14px', marginLeft: '-2px' }} />
              </button>
            </div>
          </div>

        </div>
      </div>
    </MainLayout>
  );
}
