import { Link } from "react-router-dom";

function Navbar() {
  return (
    <div
      style={{
        backgroundColor: "#343a40",
        padding: "15px"
      }}
    >
      <Link
        to="/"
        style={{
          color: "white",
          marginRight: "20px"
        }}
      >
        Dashboard
      </Link>

      <Link
        to="/webcam"
        style={{
          color: "white",
          marginRight: "20px"
        }}
      >
        Webcam
      </Link>

      <Link
        to="/reports"
        style={{
          color: "white"
        }}
      >
        Reports
      </Link>
    </div>
  );
}

export default Navbar;