import { useEffect, useState } from "react";
import api, { API_BASE_URL } from "../services/api";

function FaceRegister() {
  const [faceInfo, setFaceInfo] = useState(null);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get("/faces/me");
        if (active) setFaceInfo(res.data);
      } catch {
        if (active) setFaceInfo({ registered: false });
      }
    })();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    setMessage(null);
    if (selected) {
      setFile(selected);
      setPreviewUrl(URL.createObjectURL(selected));
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setMessage({ type: "danger", text: "Vui lòng chọn một ảnh khuôn mặt" });
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    setLoading(true);
    setMessage(null);

    try {
      const res = await api.post("/faces/upload", formData);
      setMessage({
        type: "success",
        text: res.data.message || "Đăng ký khuôn mặt thành công",
      });
      setFile(null);
      setPreviewUrl(null);
      setReloadKey((k) => k + 1);
    } catch (err) {
      setMessage({
        type: "danger",
        text:
          err?.response?.data?.detail ||
          "Không thể đăng ký ảnh. Đảm bảo ảnh rõ nét và chỉ có 1 khuôn mặt.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "24px", maxWidth: "720px" }}>
      <h1 className="mb-3">Đăng ký khuôn mặt</h1>
      <p className="text-muted">
        Tải lên ảnh chân dung rõ nét, chính diện, đủ ánh sáng và chỉ chứa một
        khuôn mặt để làm ảnh đối chiếu khi điểm danh.
      </p>

      {message && (
        <div className={`alert alert-${message.type}`}>{message.text}</div>
      )}

      <div className="row g-4">
        <div className="col-md-6">
          <div className="card p-3 bg-white shadow-sm h-100">
            <h5 className="mb-3">Ảnh khuôn mặt hiện tại</h5>
            {faceInfo?.registered && faceInfo?.image_path ? (
              <>
                <img
                  src={`${API_BASE_URL}/${faceInfo.image_path}?v=${encodeURIComponent(
                    faceInfo.updated_at || ""
                  )}`}
                  alt="Registered Face"
                  style={{
                    width: "100%",
                    maxHeight: "280px",
                    objectFit: "cover",
                    borderRadius: "10px",
                  }}
                />
                <div className="text-success small mt-2 fw-semibold">
                  Đã đăng ký khuôn mặt
                </div>
              </>
            ) : (
              <div className="text-muted py-5 text-center border rounded">
                Chưa có ảnh khuôn mặt đăng ký
              </div>
            )}
          </div>
        </div>

        <div className="col-md-6">
          <div className="card p-3 bg-white shadow-sm h-100">
            <h5 className="mb-3">
              {faceInfo?.registered ? "Cập nhật ảnh mới" : "Tải ảnh đăng ký"}
            </h5>
            <form onSubmit={handleUpload}>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="form-control mb-3"
                onChange={handleFileChange}
              />

              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="Preview"
                  style={{
                    width: "100%",
                    maxHeight: "220px",
                    objectFit: "cover",
                    borderRadius: "10px",
                    marginBottom: "12px",
                  }}
                />
              )}

              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={loading || !file}
              >
                {loading ? "Đang trích xuất đặc trưng..." : "Lưu ảnh khuôn mặt"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FaceRegister;
