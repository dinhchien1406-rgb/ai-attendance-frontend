import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import FaceRegister from "./pages/FaceRegister";
import History from "./pages/History";
import Login from "./pages/Login";
import Reports from "./pages/Reports";
import WebcamCheckin from "./pages/WebcamCheckin";

function AppContent() {
  const location = useLocation();
  const showSidebar = location.pathname !== "/";

  return (
    <>
      {showSidebar && <Sidebar />}

      <div
        style={{
          marginLeft: showSidebar ? "250px" : "0",
          padding: "20px",
          minHeight: "100vh",
        }}
      >
        <Routes>
          <Route path="/" element={<Login />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["teacher", "admin"]}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/reports"
            element={
              <ProtectedRoute allowedRoles={["teacher", "admin"]}>
                <Reports />
              </ProtectedRoute>
            }
          />

          <Route
            path="/webcam"
            element={
              <ProtectedRoute>
                <WebcamCheckin />
              </ProtectedRoute>
            }
          />

          <Route
            path="/face-register"
            element={
              <ProtectedRoute>
                <FaceRegister />
              </ProtectedRoute>
            }
          />

          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <History />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
