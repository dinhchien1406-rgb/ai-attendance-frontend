import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Login() {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [fullName, setFullName] = useState("");
  const [studentCode, setStudentCode] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    const role = localStorage.getItem("role") || "student";
    if (token) {
      navigate(role === "teacher" || role === "admin" ? "/dashboard" : "/webcam");
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const response = await api.post("/auth/login", {
        email,
        password,
      });

      const data = response.data;
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("user_id", String(data.user_id));
      localStorage.setItem("full_name", data.full_name);
      localStorage.setItem("email", data.email);
      localStorage.setItem("role", data.role || "student");
      if (data.student_code) {
        localStorage.setItem("student_code", data.student_code);
      } else {
        localStorage.removeItem("student_code");
      }

      navigate(
        data.role === "teacher" || data.role === "admin"
          ? "/dashboard"
          : "/webcam"
      );
    } catch (err) {
      setError(
        err?.response?.data?.detail || "Email hoặc mật khẩu không đúng"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!fullName.trim() || !email.trim() || !password) {
      setError("Vui lòng điền đầy đủ họ tên, email và mật khẩu");
      return;
    }
    setLoading(true);
    try {
      await api.post("/auth/register", {
        full_name: fullName.trim(),
        student_code: studentCode.trim() || null,
        email: email.trim(),
        password,
      });
      setSuccess("Đăng ký tài khoản thành công! Vui lòng đăng nhập.");
      setMode("login");
      setPassword("");
    } catch (err) {
      setError(
        err?.response?.data?.detail || "Đăng ký thất bại, vui lòng thử lại"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: "440px",
        margin: "70px auto",
        padding: "30px",
        backgroundColor: "white",
        border: "1px solid #dee2e6",
        borderRadius: "12px",
        boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
      }}
    >
      <h2 className="text-center mb-3">AI Attendance System</h2>

      <div className="btn-group w-100 mb-4">
        <button
          type="button"
          className={`btn ${mode === "login" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => {
            setMode("login");
            setError("");
          }}
        >
          Đăng nhập
        </button>
        <button
          type="button"
          className={`btn ${mode === "register" ? "btn-primary" : "btn-outline-primary"}`}
          onClick={() => {
            setMode("register");
            setError("");
            setSuccess("");
          }}
        >
          Đăng ký sinh viên
        </button>
      </div>

      {error && <div className="alert alert-danger py-2">{error}</div>}
      {success && <div className="alert alert-success py-2">{success}</div>}

      <form onSubmit={mode === "login" ? handleLogin : handleRegister}>
        {mode === "register" && (
          <>
            <div className="mb-3">
              <label className="form-label">Họ và tên</label>
              <input
                type="text"
                className="form-control"
                placeholder="Nguyễn Văn A"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Mã số sinh viên (MSSV)</label>
              <input
                type="text"
                className="form-control"
                placeholder="VD: K15THO0088"
                value={studentCode}
                onChange={(e) => setStudentCode(e.target.value)}
              />
            </div>
          </>
        )}

        <div className="mb-3">
          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-control"
            placeholder="email@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Mật khẩu</label>
          <input
            type="password"
            className="form-control"
            placeholder="Nhập mật khẩu"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-100"
        >
          {loading
            ? "Đang xử lý..."
            : mode === "login"
            ? "Đăng nhập"
            : "Tạo tài khoản"}
        </button>
      </form>
    </div>
  );
}

export default Login;
