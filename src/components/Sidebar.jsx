import {
  Link,
  useNavigate
} from "react-router-dom";

function Sidebar() {

  const navigate =
    useNavigate();

  const handleLogout = () => {

    localStorage.removeItem(
      "access_token"
    );

    navigate("/");
  };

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
        top: 0
      }}
    >

      <h2>
        AI Attendance
      </h2>
      <p
  style={{
    color: "#adb5bd"
  }}
>
  Logged In
</p>

      <hr />

      <p>
        <Link
          to="/dashboard"
          style={{
            color: "white",
            textDecoration: "none"
          }}
        >
          🏠 Dashboard
        </Link>
      </p>

      <p>
        <Link
          to="/webcam"
          style={{
            color: "white",
            textDecoration: "none"
          }}
        >
          📷 Webcam Check-in
        </Link>
      </p>

      <p>
        <Link
          to="/reports"
          style={{
            color: "white",
            textDecoration: "none"
          }}
        >
          📊 Reports
        </Link>
      </p>

      <hr />

      <button
        onClick={handleLogout}
        style={{
          width: "100%",
          padding: "10px",
          backgroundColor: "#dc3545",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer"
        }}
      >
        Logout
      </button>

    </div>
  );
}

export default Sidebar;