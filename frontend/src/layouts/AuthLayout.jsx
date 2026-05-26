import React from 'react';

function AuthLayout({ children }) {
  return (
    <div style={{
      width: "100vw",
      height: "100vh",
      display: "flex",
      fontFamily: "'Poppins', sans-serif",
      background: "#F4F4F4"
    }}>
      {/* LEFT SIDE - BANNER */}
      <div style={{
        width: "50%",
        position: "relative",
        overflow: "hidden"
      }}>
        {/* IMAGE */}
        <img
          src="/lab.jpg"
          alt="Lab"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover"
          }}
        />

        {/* BLUE OVERLAY */}
        <div style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0, 67, 92, 0.72)"
        }} />

        {/* CONTENT */}
        <div style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "50px",
          color: "white"
        }}>
          {/* TOP */}
          <div>
            <img
              src="/logo.png"
              alt="logo"
              style={{
                width: "240px",
                marginBottom: "15px"
              }}
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
            <h1 style={{
              fontSize: "22px",
              fontWeight: "500"
            }}>
              Sistem Inventaris Laboratorium JTI
            </h1>
          </div>

          {/* BOTTOM */}
          <div>
            <p style={{
              fontSize: "16px",
              lineHeight: "30px",
              width: "80%",
              marginBottom: "18px"
            }}>
              Kelola inventaris laboratorium secara terpusat, mudah dan terintegrasi.
            </p>
            <h3 style={{
              fontSize: "18px",
              fontWeight: "400",
              fontStyle: "italic"
            }}>
              Politeknik Caltex Riau
            </h3>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - CONTENT */}
      <div style={{
        width: "50%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#F5F5F5"
      }}>
        {children}
      </div>
    </div>
  );
}

export default AuthLayout;
