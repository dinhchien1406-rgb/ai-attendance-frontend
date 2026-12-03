import {
  BrowserRouter,
  Routes,
  Route,
  useLocation
} from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import WebcamCheckin from "./pages/WebcamCheckin";
import Reports from "./pages/Reports";
import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";

function AppContent() {

  const location = useLocation();

  const showSidebar =
    location.pathname !== "/";

  return (
    <>
      {showSidebar && <Sidebar />}

      <div
        style={{
          marginLeft:
            showSidebar
              ? "270px"
              : "0",
          padding: "20px"
        }}
      >
        <Routes>

          <Route
            path="/"
            element={<Login />}
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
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
            path="/reports"
            element={
              <ProtectedRoute>
                <Reports />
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