import { Link, useLocation, useNavigate } from "react-router-dom";
import api, { clearAuthStorage } from "../services/api";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const fullName = localStorage.getItem("full_name") || "Người dùng";
  const studentCode = localStorage.getItem("student_code");
  const role = localStorage.getItem("role") || "student";
  const isStaff = role === "teacher" || role === "admin";

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Ignore network/expired errors during logout
    } finally {
      clearAuthStorage();
      navigate("/");
    }
  };

  const navLinks = isStaff
    ? [
        { to: "/dashboard", label: "🏠 Dashboard" },
        { to: "/reports", label: "📊 Báo cáo & Vắng" },
        { to: "/webcam", label: "📷 Webcam Check-in" },
        { to: "/face-register", label: "🪪 Đăng ký khuôn mặt" },
        { to: "/history", label: "🕒 Lịch sử điểm danh" },
      ]
    : [
        { to: "/webcam", label: "📷 Webcam Check-in" },
        { to: "/face-register", label: "🪪 Đăng ký khuôn mặt" },
        { to: "/history", label: "🕒 Lịch sử điểm danh" },
      ];

  return (
    <div
      style={{
        width: "250px",
        height: "100vh",
        backgroundColor: "#212529",
        color: "white",
        padding: "20px",
        position: "fixed",
        left: 0,
        top: 0,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div>
        <h3 style={{ marginBottom: "8px" }}>AI Attendance</h3>
        <div
          style={{
            backgroundColor: "#2b3035",
            padding: "10px 12px",
            borderRadius: "8px",
            marginBottom: "12px",
          }}
        >
          <div style={{ fontWeight: "600", fontSize: "15px" }}>{fullName}</div>
          <div style={{ color: "#adb5bd", fontSize: "13px", marginTop: "2px" }}>
            {studentCode ? `MSSV: ${studentCode} · ` : ""}
            <span style={{ textTransform: "capitalize" }}>{role}</span>
          </div>
        </div>

        <hr style={{ borderColor: "#495057" }} />

        <nav style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {navLinks.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                style={{
                  color: "white",
                  textDecoration: "none",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  backgroundColor: active ? "#0d6efd" : "transparent",
                  fontWeight: active ? "600" : "400",
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div>
        <hr style={{ borderColor: "#495057" }} />
        <button
          onClick={handleLogout}
          style={{
            width: "100%",
            padding: "10px",
            backgroundColor: "#dc3545",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "600",
          }}
        >
          Đăng xuất
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
