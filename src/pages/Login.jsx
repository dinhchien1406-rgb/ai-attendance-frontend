import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Login() {

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {

    const token =
      localStorage.getItem(
        "access_token"
      );

    if (token) {
      navigate("/dashboard");
    }

  }, [navigate]);

  const handleLogin = async () => {

    try {

      setError("");

      const response =
        await api.post(
          "/auth/login",
          {
            email: username,
            password: password
          }
        );
      localStorage.setItem(
        "access_token",
        response.data.access_token
      );
      
      localStorage.setItem(
      "user_id",
      response.data.user_id
      );

      localStorage.setItem(
        "full_name",
        response.data.full_name
      );

      navigate("/dashboard");

    } catch (error) {

      setError(
        "Email hoặc mật khẩu không đúng"
      );

      console.error(error);
    }
  };

  return (
    <div
      style={{
        width: "400px",
        margin: "100px auto",
        padding: "30px",
        border: "1px solid #ddd",
        borderRadius: "10px",
        boxShadow:
          "0 0 10px rgba(0,0,0,0.1)"
      }}
    >
      <h1>
        AI Attendance Login
      </h1>

      <input
        type="text"
        placeholder="Email"
        value={username}
        onChange={(e) =>
          setUsername(
            e.target.value
          )
        }
        style={{
          width: "100%",
          padding: "10px",
          marginBottom: "10px"
        }}
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) =>
          setPassword(
            e.target.value
          )
        }
        style={{
          width: "100%",
          padding: "10px",
          marginBottom: "10px"
        }}
      />

      {error && (
        <p
          style={{
            color: "red",
            marginBottom: "15px"
          }}
        >
          {error}
        </p>
      )}

      <button
        onClick={handleLogin}
        style={{
          width: "100%",
          padding: "10px",
          backgroundColor: "#0d6efd",
          color: "white",
          border: "none",
          cursor: "pointer"
        }}
      >
        Login
      </button>

    </div>
  );
}

export default Login;