import React, { useState } from 'react';
import AuthLayout from '../../layouts/AuthLayout';

function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Admin credentials validation
    if (
      (email.trim() === 'admin@pcr.ac.id' || email.trim() === 'admin') &&
      (password === 'admin123' || password === 'admin')
    ) {
      onLogin();
    } else {
      setError('Email atau password salah! (Gunakan: admin@pcr.ac.id & admin123)');
    }
  };

  return (
    <AuthLayout>
      <form
        onSubmit={handleSubmit}
        style={{
          width: "380px",
          background: "white",
          borderRadius: "14px",
          padding: "40px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
          fontFamily: "'Poppins', sans-serif"
        }}
      >
        {/* TITLE */}
        <h1
          style={{
            fontSize: "32px",
            fontWeight: "700",
            color: "#111827",
            marginBottom: "8px"
          }}
        >
          Selamat datang kembali!
        </h1>

        <p
          style={{
            color: "#6B7280",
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
              color: "#374151"
            }}
          >
            Email
          </label>

          <input
            type="text"
            placeholder="name@pcr.ac.id"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "14px",
              border: "1px solid #D1D5DB",
              borderRadius: "8px",
              fontSize: "14px",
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
                color: "#374151"
              }}
            >
              Password
            </label>

            <span
              style={{
                fontSize: "12px",
                color: "#38BDF8",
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
              style={{
                width: "100%",
                padding: "14px",
                border: "1px solid #D1D5DB",
                borderRadius: "8px",
                fontSize: "14px",
                outline: "none"
              }}
            />

            <span
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: "absolute",
                right: "14px",
                top: "14px",
                color: "#9CA3AF",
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
              color: "#374151",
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
            color: "#EF4444",
            fontSize: "12px",
            marginBottom: "16px",
            backgroundColor: "rgba(239, 68, 68, 0.08)",
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid rgba(239, 68, 68, 0.2)",
            textAlign: "left"
          }}>
            {error}
          </div>
        )}

        {/* BUTTON */}
        <button
          type="submit"
          style={{
            width: "100%",
            padding: "14px",
            background: "#EF4444",
            border: "none",
            borderRadius: "8px",
            color: "white",
            fontSize: "16px",
            fontWeight: "600",
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(239,68,68,0.25)"
          }}
        >
          Masuk
        </button>

        {/* FOOTER */}
        <p
          style={{
            marginTop: "20px",
            textAlign: "center",
            fontSize: "14px",
            color: "#6B7280"
          }}
        >
          Belum punya akun?
          <span
            style={{
              color: "#38BDF8",
              marginLeft: "5px",
              cursor: "pointer"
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