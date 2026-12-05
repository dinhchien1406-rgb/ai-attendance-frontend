import { useEffect, useState } from "react";
import api from "../services/api";

function ManageAcademic() {
  const [tab, setTab] = useState("courses");
  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [students, setStudents] = useState([]);
  const [alert, setAlert] = useState(null);

  // Course form
  const [courseName, setCourseName] = useState("");
  const [courseDesc, setCourseDesc] = useState("");

  // Class form
  const [classCourseId, setClassCourseId] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [classStart, setClassStart] = useState("");
  const [classEnd, setClassEnd] = useState("");

  // Session form
  const [sessClassId, setSessClassId] = useState("");
  const [sessTitle, setSessTitle] = useState("");
  const [sessDate, setSessDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [sessStart, setSessStart] = useState("07:30");
  const [sessEnd, setSessEnd] = useState("09:30");

  // Enrollment form
  const [enrollStudentId, setEnrollStudentId] = useState("");
  const [enrollClassId, setEnrollClassId] = useState("");

  const [reloadKey, setReloadKey] = useState(0);
  const triggerReload = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [crsRes, clsRes, sessRes, enrRes, stuRes] = await Promise.all([
          api.get("/courses/"),
          api.get("/classes/"),
          api.get("/sessions/"),
          api.get("/enrollments/"),
          api.get("/auth/students"),
        ]);
        if (!active) return;

        const crsList = crsRes.data || [];
        const clsList = clsRes.data || [];
        const stuList = stuRes.data || [];

        setCourses(crsList);
        setClasses(clsList);
        setSessions(sessRes.data || []);
        setEnrollments(enrRes.data || []);
        setStudents(stuList);

        setClassCourseId((prev) =>
          !prev && crsList.length > 0 ? String(crsList[0].id) : prev
        );
        setSessClassId((prev) =>
          !prev && clsList.length > 0 ? String(clsList[0].id) : prev
        );
        setEnrollClassId((prev) =>
          !prev && clsList.length > 0 ? String(clsList[0].id) : prev
        );
        setEnrollStudentId((prev) =>
          !prev && stuList.length > 0 ? String(stuList[0].id) : prev
        );
      } catch (err) {
        if (active) {
          setAlert({
            type: "danger",
            text:
              err?.response?.data?.detail || "Không thể tải dữ liệu quản lý",
          });
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      await api.post("/courses/", {
        course_name: courseName,
        description: courseDesc,
      });
      setCourseName("");
      setCourseDesc("");
      setAlert({ type: "success", text: "Đã thêm môn học mới" });
      triggerReload();
    } catch (err) {
      setAlert({
        type: "danger",
        text: err?.response?.data?.detail || "Lỗi thêm môn học",
      });
    }
  };

  const handleDeleteCourse = async (id) => {
    try {
      await api.delete(`/courses/${id}`);
      setAlert({ type: "success", text: "Đã xóa môn học" });
      triggerReload();
    } catch (err) {
      setAlert({
        type: "danger",
        text:
          err?.response?.data?.detail ||
          "Không thể xóa môn học đang có lớp học liên kết",
      });
    }
  };

  const handleCreateClass = async (e) => {
    e.preventDefault();
    try {
      await api.post("/classes/", {
        course_id: Number(classCourseId),
        room_code: roomCode,
        start_time: classStart,
        end_time: classEnd,
      });
      setRoomCode("");
      setAlert({ type: "success", text: "Đã tạo lớp học mới" });
      triggerReload();
    } catch (err) {
      setAlert({
        type: "danger",
        text: err?.response?.data?.detail || "Lỗi tạo lớp học",
      });
    }
  };

  const handleDeleteClass = async (id) => {
    try {
      await api.delete(`/classes/${id}`);
      setAlert({ type: "success", text: "Đã xóa lớp học" });
      triggerReload();
    } catch (err) {
      setAlert({
        type: "danger",
        text:
          err?.response?.data?.detail ||
          "Không thể xóa lớp học đang có buổi học/ghi danh",
      });
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    try {
      await api.post("/sessions/", {
        class_id: Number(sessClassId),
        title: sessTitle || `Buổi học ${sessDate}`,
        session_date: sessDate,
        start_time: `${sessDate}T${sessStart}:00`,
        end_time: `${sessDate}T${sessEnd}:00`,
      });
      setSessTitle("");
      setAlert({ type: "success", text: "Đã tạo buổi học mới" });
      triggerReload();
    } catch (err) {
      setAlert({
        type: "danger",
        text: err?.response?.data?.detail || "Lỗi tạo buổi học",
      });
    }
  };

  const handleDeleteSession = async (id) => {
    try {
      await api.delete(`/sessions/${id}`);
      setAlert({ type: "success", text: "Đã xóa buổi học" });
      triggerReload();
    } catch (err) {
      setAlert({
        type: "danger",
        text:
          err?.response?.data?.detail ||
          "Không thể xóa buổi học đã có dữ liệu điểm danh",
      });
    }
  };

  const handleEnroll = async (e) => {
    e.preventDefault();
    try {
      await api.post("/enrollments/", {
        student_id: Number(enrollStudentId),
        class_id: Number(enrollClassId),
      });
      setAlert({ type: "success", text: "Đã ghi danh sinh viên vào lớp" });
      triggerReload();
    } catch (err) {
      setAlert({
        type: "danger",
        text: err?.response?.data?.detail || "Lỗi ghi danh sinh viên",
      });
    }
  };

  const handleDeleteEnrollment = async (id) => {
    try {
      await api.delete(`/enrollments/${id}`);
      setAlert({ type: "success", text: "Đã hủy ghi danh" });
      triggerReload();
    } catch (err) {
      setAlert({
        type: "danger",
        text: err?.response?.data?.detail || "Lỗi xóa ghi danh",
      });
    }
  };

  return (
    <div style={{ padding: "24px" }}>
      <h1 className="mb-3">Quản lý học vụ & Lịch buổi học</h1>

      {alert && (
        <div className={`alert alert-${alert.type} py-2`}>{alert.text}</div>
      )}

      <ul className="nav nav-tabs mb-4">
        {[
          { id: "courses", label: "Môn học" },
          { id: "classes", label: "Lớp học" },
          { id: "sessions", label: "Buổi học (Sessions)" },
          { id: "enrollments", label: "Ghi danh sinh viên" },
        ].map((t) => (
          <li className="nav-item" key={t.id}>
            <button
              className={`nav-link ${tab === t.id ? "active fw-semibold" : ""}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          </li>
        ))}
      </ul>

      {tab === "courses" && (
        <div className="row g-4">
          <div className="col-md-4">
            <div className="card p-3 bg-white shadow-sm">
              <h5 className="mb-3">Thêm môn học</h5>
              <form onSubmit={handleCreateCourse}>
                <div className="mb-3">
                  <label className="form-label">Tên môn học</label>
                  <input
                    className="form-control"
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Mô tả</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    value={courseDesc}
                    onChange={(e) => setCourseDesc(e.target.value)}
                  />
                </div>
                <button className="btn btn-primary w-100" type="submit">
                  Tạo môn học
                </button>
              </form>
            </div>
          </div>
          <div className="col-md-8">
            <div className="table-responsive bg-white rounded shadow-sm">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Tên môn học</th>
                    <th>Mô tả</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((c) => (
                    <tr key={c.id}>
                      <td>{c.id}</td>
                      <td className="fw-semibold">{c.course_name}</td>
                      <td>{c.description}</td>
                      <td className="text-end">
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteCourse(c.id)}
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === "classes" && (
        <div className="row g-4">
          <div className="col-md-4">
            <div className="card p-3 bg-white shadow-sm">
              <h5 className="mb-3">Thêm lớp học</h5>
              <form onSubmit={handleCreateClass}>
                <div className="mb-3">
                  <label className="form-label">Môn học</label>
                  <select
                    className="form-select"
                    value={classCourseId}
                    onChange={(e) => setClassCourseId(e.target.value)}
                    required
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.course_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Mã phòng</label>
                  <input
                    className="form-control"
                    placeholder="VD: CLS002"
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Bắt đầu</label>
                  <input
                    type="datetime-local"
                    className="form-control"
                    value={classStart}
                    onChange={(e) => setClassStart(e.target.value)}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Kết thúc</label>
                  <input
                    type="datetime-local"
                    className="form-control"
                    value={classEnd}
                    onChange={(e) => setClassEnd(e.target.value)}
                    required
                  />
                </div>
                <button className="btn btn-primary w-100" type="submit">
                  Tạo lớp học
                </button>
              </form>
            </div>
          </div>
          <div className="col-md-8">
            <div className="table-responsive bg-white rounded shadow-sm">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Môn học</th>
                    <th>Mã phòng</th>
                    <th>Thời gian</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {classes.map((cls) => (
                    <tr key={cls.id}>
                      <td>{cls.id}</td>
                      <td className="fw-semibold">{cls.course_name}</td>
                      <td>{cls.room_code}</td>
                      <td className="small">
                        {cls.start_time?.slice(0, 16).replace("T", " ")} →{" "}
                        {cls.end_time?.slice(0, 16).replace("T", " ")}
                      </td>
                      <td className="text-end">
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteClass(cls.id)}
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === "sessions" && (
        <div className="row g-4">
          <div className="col-md-4">
            <div className="card p-3 bg-white shadow-sm">
              <h5 className="mb-3">Tạo buổi học</h5>
              <form onSubmit={handleCreateSession}>
                <div className="mb-3">
                  <label className="form-label">Lớp học</label>
                  <select
                    className="form-select"
                    value={sessClassId}
                    onChange={(e) => setSessClassId(e.target.value)}
                    required
                  >
                    {classes.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.course_name} ({cls.room_code})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Tên buổi học</label>
                  <input
                    className="form-control"
                    placeholder="VD: Buổi 1 - Thực hành"
                    value={sessTitle}
                    onChange={(e) => setSessTitle(e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Ngày học</label>
                  <input
                    type="date"
                    className="form-control"
                    value={sessDate}
                    onChange={(e) => setSessDate(e.target.value)}
                    required
                  />
                </div>
                <div className="row g-2 mb-3">
                  <div className="col">
                    <label className="form-label">Giờ bắt đầu</label>
                    <input
                      type="time"
                      className="form-control"
                      value={sessStart}
                      onChange={(e) => setSessStart(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col">
                    <label className="form-label">Giờ kết thúc</label>
                    <input
                      type="time"
                      className="form-control"
                      value={sessEnd}
                      onChange={(e) => setSessEnd(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <button className="btn btn-primary w-100" type="submit">
                  Tạo buổi học
                </button>
              </form>
            </div>
          </div>
          <div className="col-md-8">
            <div className="table-responsive bg-white rounded shadow-sm">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Lớp</th>
                    <th>Buổi học</th>
                    <th>Ngày</th>
                    <th>Khung giờ</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((s) => (
                    <tr key={s.id}>
                      <td>{s.id}</td>
                      <td>
                        {s.course_name} ({s.room_code})
                      </td>
                      <td className="fw-semibold">{s.title}</td>
                      <td>{s.session_date}</td>
                      <td className="small">
                        {s.start_time.slice(11, 16)} - {s.end_time.slice(11, 16)}
                      </td>
                      <td className="text-end">
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteSession(s.id)}
                        >
                          Xóa
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === "enrollments" && (
        <div className="row g-4">
          <div className="col-md-4">
            <div className="card p-3 bg-white shadow-sm">
              <h5 className="mb-3">Ghi danh sinh viên</h5>
              <form onSubmit={handleEnroll}>
                <div className="mb-3">
                  <label className="form-label">Sinh viên</label>
                  <select
                    className="form-select"
                    value={enrollStudentId}
                    onChange={(e) => setEnrollStudentId(e.target.value)}
                    required
                  >
                    {students.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.student_code ? `[${st.student_code}] ` : ""}
                        {st.full_name} ({st.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mb-3">
                  <label className="form-label">Lớp học</label>
                  <select
                    className="form-select"
                    value={enrollClassId}
                    onChange={(e) => setEnrollClassId(e.target.value)}
                    required
                  >
                    {classes.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.course_name} ({cls.room_code})
                      </option>
                    ))}
                  </select>
                </div>
                <button className="btn btn-primary w-100" type="submit">
                  Ghi danh
                </button>
              </form>
            </div>
          </div>
          <div className="col-md-8">
            <div className="table-responsive bg-white rounded shadow-sm">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>MSSV</th>
                    <th>Sinh viên</th>
                    <th>Môn học</th>
                    <th>Phòng</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {enrollments.map((e) => (
                    <tr key={e.id}>
                      <td>{e.id}</td>
                      <td>{e.student_code || e.student_id}</td>
                      <td className="fw-semibold">{e.student_name}</td>
                      <td>{e.course_name}</td>
                      <td>{e.room_code}</td>
                      <td className="text-end">
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDeleteEnrollment(e.id)}
                        >
                          Hủy
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageAcademic;
