import { useEffect, useState } from "react";
import api, { API_BASE_URL } from "../services/api";

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [recentCheckins, setRecentCheckins] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [summaryResponse, recentResponse] = await Promise.all([
          api.get("/dashboard/summary"),
          api.get("/dashboard/recent-checkins"),
        ]);
        setSummary(summaryResponse.data);
        setRecentCheckins(recentResponse.data);
        setError("");
      } catch (err) {
        setError(
          err?.response?.data?.detail || "Không thể tải dữ liệu Dashboard"
        );
      }
    };

    loadDashboard();
    const interval = setInterval(loadDashboard, 5000);
    return () => clearInterval(interval);
  }, []);

  if (error) {
    return <div className="alert alert-danger m-4">{error}</div>;
  }

  if (!summary) {
    return <h4 className="p-4">Đang tải dữ liệu...</h4>;
  }

  const totalLogs = summary.success_logs + summary.failed_logs;
  const successRate =
    totalLogs > 0 ? ((summary.success_logs / totalLogs) * 100).toFixed(1) : 0;

  const cards = [
    { label: "Total Students", value: summary.total_students, bg: "#0d6efd" },
    { label: "Total Classes", value: summary.total_classes, bg: "#198754" },
    { label: "Attendance Today", value: summary.attendance_today, bg: "#6610f2" },
    { label: "Success Logs", value: summary.success_logs, bg: "#20c997" },
    { label: "Failed Logs", value: summary.failed_logs, bg: "#dc3545" },
    { label: "Success Rate", value: `${successRate}%`, bg: "#fd7e14" },
  ];

  const statusBadgeColor = (status) => {
    if (status === "success") return "#28a745";
    if (status === "failed" || status === "no_face_detected") return "#dc3545";
    if (status === "duplicate") return "#ffc107";
    return "#6c757d";
  };

  return (
    <div style={{ padding: "24px" }}>
      <h1 className="mb-4">AI Attendance Dashboard</h1>

      <div
        style={{
          display: "flex",
          gap: "16px",
          flexWrap: "wrap",
          marginBottom: "28px",
        }}
      >
        {cards.map((card) => (
          <div
            key={card.label}
            style={{
              backgroundColor: card.bg,
              color: "white",
              padding: "18px 22px",
              borderRadius: "12px",
              minWidth: "175px",
              flex: "1 1 175px",
            }}
          >
            <div style={{ fontSize: "14px", opacity: 0.9 }}>{card.label}</div>
            <div style={{ fontSize: "32px", fontWeight: "700" }}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      <h3 className="mb-3">Recent Check-ins</h3>

      {selectedImage && (
        <div
          className="card p-3 mb-3"
          style={{ maxWidth: "360px", backgroundColor: "white" }}
        >
          <div className="d-flex justify-content-between align-items-center mb-2">
            <strong>Ảnh Check-in</strong>
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setSelectedImage(null)}
            >
              Đóng
            </button>
          </div>
          <img
            src={`${API_BASE_URL}/${selectedImage}`}
            alt="Checkin"
            style={{ width: "100%", borderRadius: "8px" }}
          />
        </div>
      )}

      <div className="table-responsive bg-white rounded shadow-sm">
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>Sinh viên</th>
              <th>Status</th>
              <th>Distance</th>
              <th>Time</th>
              <th>Image</th>
            </tr>
          </thead>
          <tbody>
            {recentCheckins.map((log) => (
              <tr key={log.id}>
                <td>{log.id}</td>
                <td>
                  {log.full_name ? (
                    <>
                      <strong>{log.full_name}</strong>
                      {log.student_code && (
                        <span className="text-muted ms-1">
                          ({log.student_code})
                        </span>
                      )}
                    </>
                  ) : (
                    `User #${log.user_id}`
                  )}
                </td>
                <td>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: "6px",
                      color: log.status === "duplicate" ? "#212529" : "white",
                      fontWeight: "600",
                      fontSize: "13px",
                      backgroundColor: statusBadgeColor(log.status),
                    }}
                  >
                    {log.status}
                  </span>
                </td>
                <td
                  style={{
                    fontWeight: "600",
                    color:
                      log.distance === null || log.distance === undefined
                        ? "#6c757d"
                        : log.distance <= 0.3
                        ? "green"
                        : log.distance <= 0.4
                        ? "orange"
                        : "red",
                  }}
                >
                  {log.distance !== null && log.distance !== undefined
                    ? Number(log.distance).toFixed(3)
                    : "N/A"}
                </td>
                <td>{log.checkin_time}</td>
                <td>
                  {log.image_path ? (
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => setSelectedImage(log.image_path)}
                    >
                      View
                    </button>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;
