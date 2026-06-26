import React, { useState } from 'react';
import AuthLayout from '../../layouts/AuthLayout';
import { authApi } from '../../api/authApi';
import useAuthStore from '../../store/useAuthStore';

// [Materi Pertemuan 2]: Component Login
function Login({ onLogin }) {
  // [Materi Pertemuan 3 & 11]: Pengelolaan State pada Form Inputs (Controlled Components)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const setAuth = useAuthStore((state) => state.setAuth);

  // [Materi Pertemuan 3 & 11]: Event Handling untuk Form Submission & Validasi
  const handleSubmit = async (e) => {
    e.preventDefault(); // Mencegah reload halaman
    setError('');
    setIsLoading(true);

    try {
      const inputEmail = email.trim();
      // [Materi Pertemuan 13]: Komunikasi HTTP Request menggunakan Axios
      const response = await authApi.login(inputEmail, password);
      
      if (response.status) {
        setAuth(response.data.user, response.data.token);
      } else {
        setError(response.message || 'Login gagal.');
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Terjadi kesalahan pada server. Pastikan server berjalan.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout>
      <style>
        {`
          .glass-input {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          }
          .glass-input:focus {
            transform: scale(1.02);
            box-shadow: 0 0 0 4px rgba(2, 132, 199, 0.2);
            background: rgba(255, 255, 255, 0.15) !important;
          }
          .glass-input::placeholder {
            color: rgba(255, 255, 255, 0.6);
          }
          .glass-button {
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
          }
          .glass-button:hover {
            transform: translateY(-2px);
            background: #0369a1 !important;
            box-shadow: 0 8px 16px rgba(2, 132, 199, 0.4) !important;
          }
          @keyframes slideUpFade {
            from { opacity: 0; transform: translateY(30px) scale(0.95); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }
        `}
      </style>
      <form
        onSubmit={handleSubmit}
        style={{
          width: "380px",
          background: "rgba(255, 255, 255, 0.15)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          border: "1px solid rgba(255, 255, 255, 0.3)",
          borderRadius: "20px",
          padding: "40px",
          boxShadow: "0 16px 40px rgba(0, 0, 0, 0.25)",
          fontFamily: "'Poppins', sans-serif",
          color: "white",
          animation: "slideUpFade 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards",
          position: "relative",
          zIndex: 10
        }}
      >
        {/* TITLE */}
        <h1
          style={{
            fontSize: "32px",
            fontWeight: "700",
            color: "white",
            marginBottom: "8px"
          }}
        >
          Selamat datang kembali!
        </h1>

        <p
          style={{
            color: "rgba(255, 255, 255, 0.8)",
            fontSize: "14px",
            marginBottom: "30px"
          }}
        >
          Silakan masuk untuk melanjutkan
        </p>

        {/* EMAIL */}
        <div style={{ marginBottom: "20px" }}>
          <label
            style={{
              display: "block",
              marginBottom: "8px",
              fontSize: "14px",
              fontWeight: "500",
              color: "white"
            }}
          >
            Email
          </label>

          <input
            type="email"
            placeholder="name@pcr.ac.id"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="glass-input"
            style={{
              width: "100%",
              padding: "14px",
              background: "rgba(255, 255, 255, 0.1)",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              borderRadius: "8px",
              fontSize: "14px",
              color: "white",
              outline: "none"
            }}
          />
        </div>

        {/* PASSWORD */}
        <div style={{ marginBottom: "18px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "8px"
            }}
          >
            <label
              style={{
                fontSize: "14px",
                fontWeight: "500",
                color: "white"
              }}
            >
              Password
            </label>

            <span
              style={{
                fontSize: "12px",
                color: "#7dd3fc",
                cursor: "pointer"
              }}
            >
              Lupa password?
            </span>
          </div>

          <div style={{ position: "relative" }}>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="glass-input"
              style={{
                width: "100%",
                padding: "14px",
                background: "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                borderRadius: "8px",
                fontSize: "14px",
                color: "white",
                outline: "none"
              }}
            />

            <span
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: "absolute",
                right: "14px",
                top: "14px",
                color: "rgba(255, 255, 255, 0.7)",
                fontSize: "14px",
                cursor: "pointer",
                userSelect: "none"
              }}
            >
              {showPassword ? "👁️‍🗨️" : "👁️"}
            </span>
          </div>
        </div>

        {/* CHECKBOX */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "25px"
          }}
        >
          <input type="checkbox" id="remember" />
          <label
            htmlFor="remember"
            style={{
              fontSize: "14px",
              color: "rgba(255, 255, 255, 0.9)",
              cursor: "pointer",
              userSelect: "none"
            }}
          >
            Ingat saya
          </label>
        </div>

        {/* ERROR DISPLAY */}
        {error && (
          <div style={{
            color: "#fca5a5",
            fontSize: "12px",
            marginBottom: "16px",
            backgroundColor: "rgba(239, 68, 68, 0.2)",
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid rgba(239, 68, 68, 0.4)",
            textAlign: "left"
          }}>
            {error}
          </div>
        )}

        {/* BUTTON */}
        <button
          type="submit"
          disabled={isLoading}
          className="glass-button"
          style={{
            width: "100%",
            padding: "14px",
            background: isLoading ? "rgba(2, 132, 199, 0.5)" : "#0284c7",
            border: "none",
            borderRadius: "8px",
            color: "white",
            fontSize: "16px",
            fontWeight: "600",
            cursor: isLoading ? "not-allowed" : "pointer",
            boxShadow: "0 4px 12px rgba(2, 132, 199, 0.3)",
            transition: "background 0.3s ease"
          }}
        >
          {isLoading ? 'Memproses...' : 'Masuk'}
        </button>

        {/* FOOTER */}
        <p
          style={{
            marginTop: "20px",
            textAlign: "center",
            fontSize: "14px",
            color: "rgba(255, 255, 255, 0.8)"
          }}
        >
          Belum punya akun?
          <span
            style={{
              color: "#7dd3fc",
              marginLeft: "5px",
              cursor: "pointer",
              fontWeight: "500"
            }}
          >
            Hubungi Admin
          </span>
        </p>
      </form>
    </AuthLayout>
  );
}

export default Login;