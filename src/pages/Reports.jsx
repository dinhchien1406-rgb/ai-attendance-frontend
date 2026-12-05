import { useEffect, useState } from "react";
import api from "../services/api";

function Reports() {
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [report, setReport] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [absentData, setAbsentData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadClasses = async () => {
      try {
        const res = await api.get("/classes/");
        const list = res.data || [];
        setClasses(list);
        if (list.length > 0) {
          setSelectedClassId(String(list[0].id));
        }
      } catch (err) {
        setError(
          err?.response?.data?.detail || "Không thể tải danh sách lớp học"
        );
      }
    };
    loadClasses();
  }, []);

  useEffect(() => {
    if (!selectedClassId) return;

    const loadClassDetails = async () => {
      try {
        setError("");
        const [repRes, sessRes, absRes] = await Promise.all([
          api.get(`/dashboard/report/${selectedClassId}`),
          api.get("/sessions/", { params: { class_id: selectedClassId } }),
          api.get(`/attendance/absent/${selectedClassId}`),
        ]);
        setReport(repRes.data);
        const sessList = sessRes.data || [];
        setSessions(sessList);
        setSelectedSessionId(
          absRes.data?.session_id ? String(absRes.data.session_id) : ""
        );
        setAbsentData(absRes.data);
      } catch (err) {
        setError(err?.response?.data?.detail || "Không thể tải báo cáo lớp học");
      }
    };

    loadClassDetails();
  }, [selectedClassId]);

  const handleSessionChange = async (sessionId) => {
    setSelectedSessionId(sessionId);
    try {
      const absRes = await api.get(`/attendance/absent/${selectedClassId}`, {
        params: sessionId ? { session_id: sessionId } : {},
      });
      setAbsentData(absRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleExport = async () => {
    try {
      const res = await api.get("/attendance/export", {
        params: selectedClassId ? { class_id: selectedClassId } : {},
        responseType: "blob",
      });
      const blob = new Blob([res.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        report?.room_code
          ? `attendance_report_${report.room_code}.xlsx`
          : "attendance_report.xlsx"
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err?.response?.data?.detail || "Xuất Excel thất bại");
    }
  };

  const formatTime = (iso) => {
    if (!iso) return "N/A";
    return iso.replace("T", " ").slice(0, 16);
  };

  return (
    <div style={{ padding: "24px" }}>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <h1 className="mb-0">Báo cáo chuyên cần</h1>
        <button
          onClick={handleExport}
          disabled={!selectedClassId}
          className="btn btn-success"
        >
          Export Excel
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card p-3 mb-4 bg-white shadow-sm">
        <div className="row g-3 align-items-end">
          <div className="col-md-5">
            <label className="form-label fw-semibold">Chọn lớp học</label>
            <select
              className="form-select"
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
            >
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.course_name} - Phòng {cls.room_code}
                </option>
              ))}
            </select>
          </div>

          {report && (
            <div className="col-md-7">
              <div className="d-flex flex-wrap gap-3">
                <div>
                  <span className="text-muted small d-block">Môn học</span>
                  <strong>{report.course_name}</strong>
                </div>
                <div>
                  <span className="text-muted small d-block">Phòng</span>
                  <strong>{report.room_code}</strong>
                </div>
                <div>
                  <span className="text-muted small d-block">Thời gian lớp</span>
                  <strong>
                    {formatTime(report.start_time)} → {formatTime(report.end_time)}
                  </strong>
                </div>
                <div>
                  <span className="text-muted small d-block">Tổng số buổi</span>
                  <strong>{report.total_sessions}</strong>
                </div>
                <div>
                  <span className="text-muted small d-block">Sĩ số</span>
                  <strong>{report.total_students}</strong>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {report && (
        <div className="table-responsive bg-white rounded shadow-sm mb-4">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-dark">
              <tr>
                <th>Student ID (MSSV)</th>
                <th>Student Name</th>
                <th className="text-center">Present</th>
                <th className="text-center">Late</th>
                <th className="text-center">Absent</th>
                <th className="text-center">Attendance Rate</th>
              </tr>
            </thead>
            <tbody>
              {report.students.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-3 text-muted">
                    Chưa có sinh viên ghi danh trong lớp này
                  </td>
                </tr>
              ) : (
                report.students.map((student) => (
                  <tr key={student.user_id}>
                    <td className="fw-semibold">{student.student_id}</td>
                    <td>{student.full_name}</td>
                    <td className="text-center text-success fw-bold">
                      {student.present}
                    </td>
                    <td className="text-center text-warning fw-bold">
                      {student.late}
                    </td>
                    <td className="text-center text-danger fw-bold">
                      {student.absent}
                    </td>
                    <td className="text-center fw-semibold">
                      {student.attendance_rate}%
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="card p-3 bg-white shadow-sm">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <h4 className="mb-0">Danh sách sinh viên vắng mặt</h4>
          <div style={{ minWidth: "260px" }}>
            <select
              className="form-select form-select-sm"
              value={selectedSessionId}
              onChange={(e) => handleSessionChange(e.target.value)}
            >
              {sessions.length === 0 ? (
                <option value="">-- Chưa có buổi học --</option>
              ) : (
                sessions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({s.session_date})
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        {absentData && absentData.absent_students?.length > 0 ? (
          <ul className="list-group">
            {absentData.absent_students.map((st) => (
              <li
                key={st.user_id}
                className="list-group-item d-flex justify-content-between align-items-center"
              >
                <span>
                  <strong>{st.student_id}</strong> - {st.full_name}
                </span>
                <span className="text-muted small">{st.email}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-success fw-semibold">
            Không có sinh viên vắng trong buổi học này.
          </div>
        )}
      </div>
    </div>
  );
}

export default Reports;
