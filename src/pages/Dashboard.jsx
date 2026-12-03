import { useEffect, useState } from "react";
import api from "../services/api";



function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [recentCheckins, setRecentCheckins] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {

  loadDashboard();

  const interval =
    setInterval(
      loadDashboard,
      5000
    );

  return () =>
    clearInterval(interval);

}, []);

  const loadDashboard = async () => {
    try {
      const summaryResponse =
        await api.get("/dashboard/summary");

      const recentResponse =
        await api.get("/dashboard/recent-checkins");

      setSummary(summaryResponse.data);
      setRecentCheckins(recentResponse.data);
    } catch (error) {
      console.error(error);
    }
  };

  if (!summary) {
    return <h2>Loading...</h2>;
  }
  const totalLogs =
  summary.success_logs +
  summary.failed_logs;

const successRate =
  totalLogs > 0
    ? (
        summary.success_logs /
        totalLogs *
        100
      ).toFixed(1)
    : 0;

  return (
    <div
      style={{
        padding: "30px",
        fontFamily: "Arial"
      }}
    >
      <h1>AI Attendance Dashboard</h1>

     <div
  style={{
    display: "flex",
    gap: "20px",
    flexWrap: "wrap",
    marginTop: "20px",
    marginBottom: "30px"
  }}
>

  <div
    style={{
      backgroundColor: "#0d6efd",
      color: "white",
      padding: "20px",
      borderRadius: "12px",
      minWidth: "180px"
    }}
  >
    <h4>Total Students</h4>
    <h1>{summary.total_students}</h1>
  </div>

  <div
    style={{
      backgroundColor: "#198754",
      color: "white",
      padding: "20px",
      borderRadius: "12px",
      minWidth: "180px"
    }}
  >
    <h4>Total Classes</h4>
    <h1>{summary.total_classes}</h1>
  </div>

  <div
    style={{
      backgroundColor: "#6610f2",
      color: "white",
      padding: "20px",
      borderRadius: "12px",
      minWidth: "180px"
    }}
  >
    <h4>Attendance Today</h4>
    <h1>{summary.attendance_today}</h1>
  </div>

  <div
    style={{
      backgroundColor: "#20c997",
      color: "white",
      padding: "20px",
      borderRadius: "12px",
      minWidth: "180px"
    }}
  >
    <h4>Success Logs</h4>
    <h1>{summary.success_logs}</h1>
  </div>

  <div
    style={{
      backgroundColor: "#dc3545",
      color: "white",
      padding: "20px",
      borderRadius: "12px",
      minWidth: "180px"
    }}
  >
    <h4>Failed Logs</h4>
    <h1>{summary.failed_logs}</h1>
  </div>
  <div
  style={{
    backgroundColor: "#fd7e14",
    color: "white",
    padding: "20px",
    borderRadius: "12px",
    minWidth: "180px"
  }}
>
  <h4>Success Rate</h4>
  <h1>{successRate}%</h1>
    </div>

</div>


      <h2>Recent Check-ins</h2>
      {selectedImage && (
  <div
    style={{
      marginBottom: "20px"
    }}
  >
    <h3>Check-in Image</h3>

    <img
      src={`https://batch-entire-unify.ngrok-free.dev/${selectedImage}`}
      alt="Checkin"
      style={{
        width: "300px",
        borderRadius: "10px"
      }}
    />
  </div>
)}

      <table
        style={{
            width: "100%",
            borderCollapse: "collapse",
            backgroundColor: "white"
        }}
    >
        <thead>
          <tr>
            <th style={{padding:"10px", background:"#f1f3f5"}}>
            ID
            </th>
            <th style={{padding:"10px", background:"#f1f3f5"}}>
            User ID
            </th>
            <th style={{padding:"10px", background:"#f1f3f5"}}>
            Status
            </th>
            <th style={{padding:"10px", background:"#f1f3f5"}}>
            Distance
            </th>
            <th style={{padding:"10px", background:"#f1f3f5"}}>
            Time
            </th>
            <th style={{padding:"10px", background:"#f1f3f5"}}>
            Image
            </th>
          </tr>
        </thead>

        <tbody>
  {recentCheckins.map((log) => (
    <tr key={log.id}>
      <td>{log.id}</td>

      <td>{log.user_id}</td>

      <td>
        <span
          style={{
            padding: "6px 12px",
            borderRadius: "8px",
            color: "white",
            fontWeight: "bold",
            backgroundColor:
              log.status === "success"
                ? "#28a745"
                : log.status === "failed"
                ? "#dc3545"
                : log.status === "duplicate"
                ? "#ffc107"
                : "#6c757d"
          }}
        >
          {log.status}
        </span>
      </td>

      <td
        style={{
          fontWeight: "bold",
          color:
            log.distance <= 0.3
              ? "green"
              : log.distance <= 0.5
              ? "orange"
              : "red"
        }}
      >
        {Number(log.distance).toFixed(3)}
      </td>

      <td>{log.checkin_time}</td>
      <td>
  <button
    onClick={() =>
      setSelectedImage(log.image_path)
    }
  >
    View
  </button>
</td>
    </tr>
  ))}
        </tbody>
      </table>
    </div>
  );
}

export default Dashboard;