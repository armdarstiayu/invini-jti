function AuthLayout({ children }) {
  return (
    <div style={{
      width: "100vw",
      height: "100vh",
      display: "flex",
      fontFamily: "'Poppins', sans-serif",
      position: "relative",
      overflow: "hidden"
    }}>
      {/* BACKGROUND IMAGE AND OVERLAY */}
      <div style={{
        position: "absolute",
        inset: 0,
        zIndex: 0
      }}>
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

        {/* FLOATING RINGS */}
        <style>
          {`
            @keyframes float {
              0% { transform: translateY(0) scale(1); opacity: 0.15; }
              50% { transform: translateY(-50px) scale(1.05); opacity: 0.45; }
              100% { transform: translateY(0) scale(1); opacity: 0.15; }
            }
            .shape {
              position: absolute;
              border-radius: 50%;
              border: 8px solid rgba(255, 255, 255, 0.2);
              background: transparent;
              animation: float 8s infinite ease-in-out;
            }
          `}
        </style>
        
        {/* Shape 1 */}
        <div className="shape" style={{
          top: '15%', left: '8%',
          width: '120px', height: '120px',
          borderWidth: '12px',
          animationDuration: '7s'
        }} />
        
        {/* Shape 2 */}
        <div className="shape" style={{
          bottom: '20%', left: '25%',
          width: '90px', height: '90px',
          borderWidth: '8px',
          animationDuration: '8s', animationDelay: '1s'
        }} />

        {/* Shape 3 */}
        <div className="shape" style={{
          top: '30%', right: '12%',
          width: '160px', height: '160px',
          borderWidth: '16px',
          animationDuration: '12s', animationDelay: '0.5s'
        }} />

        {/* Shape 4 */}
        <div className="shape" style={{
          bottom: '15%', right: '35%',
          width: '85px', height: '85px',
          borderWidth: '10px',
          animationDuration: '6s', animationDelay: '2s'
        }} />

        {/* Shape 5 */}
        <div className="shape" style={{
          top: '10%', right: '35%',
          width: '100px', height: '100px',
          borderWidth: '10px',
          animationDuration: '9s', animationDelay: '2.5s'
        }} />

        {/* Shape 6 */}
        <div className="shape" style={{
          top: '60%', left: '12%',
          width: '140px', height: '140px',
          borderWidth: '14px',
          animationDuration: '10s', animationDelay: '1.5s'
        }} />

        {/* Shape 7 */}
        <div className="shape" style={{
          top: '5%', left: '45%',
          width: '70px', height: '70px',
          borderWidth: '6px',
          animationDuration: '5s', animationDelay: '0.5s'
        }} />

        {/* Shape 8 */}
        <div className="shape" style={{
          bottom: '35%', right: '10%',
          width: '130px', height: '130px',
          borderWidth: '12px',
          animationDuration: '11s', animationDelay: '3.5s'
        }} />

        {/* Shape 9 */}
        <div className="shape" style={{
          bottom: '8%', left: '45%',
          width: '110px', height: '110px',
          borderWidth: '8px',
          animationDuration: '8.5s', animationDelay: '2s'
        }} />

        {/* Shape 10 */}
        <div className="shape" style={{
          top: '65%', right: '28%',
          width: '150px', height: '150px',
          borderWidth: '15px',
          animationDuration: '13s', animationDelay: '1s'
        }} />
      </div>

      {/* FOREGROUND CONTENT */}
      <div style={{
        position: "relative",
        zIndex: 1,
        width: "100%",
        display: "flex"
      }}>
        {/* LEFT SIDE - CONTENT */}
        <div style={{
          width: "50%",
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

        {/* RIGHT SIDE - CONTENT (FORM) */}
        <div style={{
          width: "50%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center"
        }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
