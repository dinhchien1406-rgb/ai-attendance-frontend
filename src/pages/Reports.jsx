import { useEffect, useState } from "react";
import api from "../services/api";

function Reports() {

  const [report, setReport] =
    useState(null);

  useEffect(() => {
    loadReport();
  }, []);

  const loadReport = async () => {

    try {

      const response =
        await api.get(
          "/dashboard/report/1"
        );

      setReport(
        response.data
      );

    } catch (error) {

      console.error(error);

    }

  };

  if (!report) {
    return <h2>Loading...</h2>;
  }
const handleExport = () => {

  window.open(
    "http://127.0.0.1:8000/attendance/export",
    "_blank"
  );

};
  return (
    <div
      style={{
        padding: "30px"
      }}
    >

      <h1>
        Attendance Report
      </h1>

      <h3>
        Room:
        {" "}
        {report.room_code}
      </h3>

      <h3>
        Total Students:
        {" "}
        {report.total_students}
      </h3>
      <button
        onClick={handleExport}
        style={{
            padding: "10px 20px",
            backgroundColor: "#198754",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            marginBottom: "20px"
        }}
        >
        Export Excel
        </button>

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginTop: "20px"
        }}
      >

        <thead>

          <tr
            style={{
              backgroundColor:
                "#343a40",
              color: "white"
            }}
          >

            <th
              style={{
                padding: "10px"
              }}
            >
              Student ID
            </th>

            <th
              style={{
                padding: "10px"
              }}
            >
              Name
            </th>

            <th
              style={{
                padding: "10px"
              }}
            >
              Present
            </th>

            <th
              style={{
                padding: "10px"
              }}
            >
              Absent
            </th>

            <th
              style={{
                padding: "10px"
              }}
            >
              Attendance Rate
            </th>

          </tr>

        </thead>

        <tbody>

          {report.students.map(
            (student) => (

              <tr
                key={
                  student.student_id
                }
              >

                <td
                  style={{
                    padding: "10px",
                    textAlign: "center"
                  }}
                >
                  {student.student_id}
                </td>

                <td
                  style={{
                    padding: "10px"
                  }}
                >
                  {student.full_name}
                </td>

                <td
                  style={{
                    padding: "10px",
                    textAlign: "center",
                    color: "green",
                    fontWeight: "bold"
                  }}
                >
                  {student.present}
                </td>

                <td
                  style={{
                    padding: "10px",
                    textAlign: "center",
                    color: "red",
                    fontWeight: "bold"
                  }}
                >
                  {student.absent}
                </td>

                <td
                  style={{
                    padding: "10px",
                    textAlign: "center"
                  }}
                >
                  {student.attendance_rate}%
                </td>

              </tr>

            )
          )}

        </tbody>

      </table>

    </div>
  );
}

export default Reports;