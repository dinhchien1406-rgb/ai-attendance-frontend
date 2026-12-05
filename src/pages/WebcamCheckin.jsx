import { useEffect, useRef, useState } from "react";
import api from "../services/api";

function WebcamCheckin() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [enrollments, setEnrollments] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [faceRegistered, setFaceRegistered] = useState(true);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cameraError, setCameraError] = useState("");

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      stream.getTracks().forEach((track) => {
        track.stop();
        track.enabled = false;
      });
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    let active = true;

    const init = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (active && videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        if (active) setCameraError("");
      } catch {
        if (active) {
          setCameraError("Không thể truy cập camera. Vui lòng cấp quyền webcam.");
        }
      }

      try {
        const [enrRes, faceRes] = await Promise.all([
          api.get("/enrollments/my"),
          api.get("/faces/me"),
        ]);
        if (!active) return;

        const list = enrRes.data || [];
        setEnrollments(list);
        setFaceRegistered(Boolean(faceRes.data?.registered));

        if (list.length > 0) {
          setSelectedClassId(String(list[0].class_id));
          if (list[0].sessions && list[0].sessions.length > 0) {
            setSelectedSessionId(String(list[0].sessions[0].id));
          }
        }
      } catch {
        // ignore initial error
      }
    };

    init();
    return () => {
      active = false;
      stopCamera();
    };
  }, []);

  const currentClass = enrollments.find(
    (e) => String(e.class_id) === String(selectedClassId)
  );
  const availableSessions = currentClass?.sessions || [];

  const handleClassChange = (newClassId) => {
    setSelectedClassId(newClassId);
    const cls = enrollments.find((e) => String(e.class_id) === newClassId);
    if (cls && cls.sessions && cls.sessions.length > 0) {
      setSelectedSessionId(String(cls.sessions[0].id));
    } else {
      setSelectedSessionId("");
    }
  };

  const handleCheckin = () => {
    if (!selectedClassId) {
      setResult({
        type: "danger",
        title: "Chưa chọn lớp học",
        message: "Vui lòng chọn lớp học trước khi điểm danh.",
      });
      return;
    }

    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!video || !video.videoWidth) {
      setResult({
        type: "danger",
        title: "Camera chưa sẵn sàng",
        message: "Vui lòng đợi webcam khởi động.",
      });
      return;
    }

    const context = canvas.getContext("2d");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    setLoading(true);
    setResult(null);

    canvas.toBlob(async (blob) => {
      const formData = new FormData();
      formData.append("file", blob, "capture.jpg");

      try {
        const params = { class_id: selectedClassId };
        if (selectedSessionId) {
          params.session_id = selectedSessionId;
        }
        const response = await api.post("/attendance/checkin", formData, {
          params,
        });
        const data = response.data;

        if (data.status === "success") {
          setResult({
            type: "success",
            title: "Điểm danh thành công",
            message: data.message,
            distance: data.distance,
            threshold: data.threshold,
            attendance_status: data.attendance_status,
            checkin_time: data.checkin_time,
          });
        } else if (data.status === "duplicate") {
          setResult({
            type: "warning",
            title: "Đã điểm danh (Duplicate)",
            message: data.message,
          });
        } else {
          setResult({
            type: "danger",
            title: "Xác thực thất bại (Failed)",
            message: data.message || "Khuôn mặt không khớp",
            distance: data.distance,
            threshold: data.threshold,
          });
        }
      } catch (error) {
        setResult({
          type: "danger",
          title: "Không thể điểm danh",
          message:
            error?.response?.data?.detail || "Lỗi kết nối khi điểm danh",
        });
      } finally {
        setLoading(false);
      }
    }, "image/jpeg");
  };

  return (
    <div style={{ padding: "24px", maxWidth: "820px" }}>
      <h1 className="mb-3">Webcam Check-in</h1>

      {!faceRegistered && (
        <div className="alert alert-warning">
          Bạn chưa đăng ký ảnh khuôn mặt. Vui lòng vào mục{" "}
          <strong>Đăng ký khuôn mặt</strong> trước khi điểm danh.
        </div>
      )}

      {enrollments.length === 0 && (
        <div className="alert alert-info">
          Bạn chưa được ghi danh vào lớp học nào. Liên hệ giảng viên để được
          ghi danh.
        </div>
      )}

      <div className="card p-3 mb-3 bg-white shadow-sm">
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label fw-semibold">Chọn lớp học</label>
            <select
              className="form-select"
              value={selectedClassId}
              onChange={(e) => handleClassChange(e.target.value)}
            >
              {enrollments.length === 0 && <option value="">-- Không có lớp --</option>}
              {enrollments.map((enr) => (
                <option key={enr.class_id} value={enr.class_id}>
                  {enr.course_name} ({enr.room_code})
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label fw-semibold">Chọn buổi học</label>
            <select
              className="form-select"
              value={selectedSessionId}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              disabled={availableSessions.length === 0}
            >
              {availableSessions.length === 0 ? (
                <option value="">-- Chưa có buổi học --</option>
              ) : (
                availableSessions.map((sess) => (
                  <option key={sess.id} value={sess.id}>
                    {sess.title} ({sess.session_date})
                    {sess.is_today ? " [Hôm nay]" : ""}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>
      </div>

      {cameraError && <div className="alert alert-danger">{cameraError}</div>}

      <div className="mb-3">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          style={{
            width: "100%",
            maxWidth: "600px",
            borderRadius: "12px",
            backgroundColor: "#000",
          }}
        />
      </div>

      <button
        className="btn btn-primary btn-lg mb-3"
        onClick={handleCheckin}
        disabled={loading || !selectedClassId}
      >
        {loading ? "Đang xác thực khuôn mặt..." : "Chụp ảnh & Điểm danh"}
      </button>

      {result && (
        <div className={`alert alert-${result.type} shadow-sm`}>
          <h5 className="alert-heading mb-1">{result.title}</h5>
          <p className="mb-1">{result.message}</p>
          {result.distance !== undefined && result.distance !== null && (
            <div className="small">
              Distance: <strong>{Number(result.distance).toFixed(4)}</strong>
              {result.threshold !== undefined && (
                <> (Ngưỡng Facenet cosine: {result.threshold})</>
              )}
            </div>
          )}
          {result.attendance_status && (
            <div className="small">
              Trạng thái: <strong>{result.attendance_status}</strong>
              {result.checkin_time ? ` · Lúc ${result.checkin_time}` : ""}
            </div>
          )}
        </div>
      )}

      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
}

export default WebcamCheckin;
