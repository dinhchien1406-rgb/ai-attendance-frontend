import { useEffect, useState } from "react";
import api, { API_BASE_URL } from "../services/api";

function History() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const res = await api.get("/attendance/history");
        setRecords(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, []);

  if (loading) {
    return <h4 className="p-4">Đang tải lịch sử điểm danh...</h4>;
  }

  return (
    <div style={{ padding: "24px" }}>
      <h1 className="mb-4">Lịch sử điểm danh</h1>

      {selectedImage && (
        <div
          className="card p-3 mb-3 bg-white shadow-sm"
          style={{ maxWidth: "340px" }}
        >
          <div className="d-flex justify-content-between align-items-center mb-2">
            <strong>Ảnh điểm danh</strong>
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setSelectedImage(null)}
            >
              Đóng
            </button>
          </div>
          <img
            src={`${API_BASE_URL}/${selectedImage}`}
            alt="Attendance Snapshot"
            style={{ width: "100%", borderRadius: "8px" }}
          />
        </div>
      )}

      {records.length === 0 ? (
        <div className="alert alert-info">Chưa có dữ liệu điểm danh nào.</div>
      ) : (
        <div className="table-responsive bg-white rounded shadow-sm">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>MSSV</th>
                <th>Họ tên</th>
                <th>Môn học</th>
                <th>Phòng</th>
                <th>Buổi học</th>
                <th>Ngày</th>
                <th>Giờ điểm danh</th>
                <th>Trạng thái</th>
                <th>Distance</th>
                <th>Ảnh</th>
              </tr>
            </thead>
            <tbody>
              {records.map((rec) => (
                <tr key={rec.id}>
                  <td>{rec.student_id}</td>
                  <td>{rec.student_name}</td>
                  <td>{rec.course_name}</td>
                  <td>{rec.room_code}</td>
                  <td>{rec.session_title}</td>
                  <td>{rec.attendance_date}</td>
                  <td>{rec.checkin_time || "—"}</td>
                  <td>
                    <span
                      className={`badge ${
                        rec.status === "present"
                          ? "bg-success"
                          : rec.status === "late"
                          ? "bg-warning text-dark"
                          : "bg-secondary"
                      }`}
                    >
                      {rec.status}
                    </span>
                  </td>
                  <td>
                    {rec.distance !== null && rec.distance !== undefined
                      ? Number(rec.distance).toFixed(3)
                      : "N/A"}
                  </td>
                  <td>
                    {rec.checkin_image ? (
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => setSelectedImage(rec.checkin_image)}
                      >
                        Xem
                      </button>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default History;
