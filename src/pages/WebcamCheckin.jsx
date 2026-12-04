import { useEffect, useRef, useState } from "react";
import api from "../services/api";
import { useLocation } from "react-router-dom";

function WebcamCheckin() {

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [message, setMessage] = useState("");
  
  const location = useLocation();

console.log(
  "Current path:",
  location.pathname
);
  const stopCamera = () => {

  if (
    videoRef.current &&
    videoRef.current.srcObject
  ) {

    const stream =
      videoRef.current.srcObject;

    stream
      .getTracks()
      .forEach(track => {

        track.stop();

        track.enabled = false;

      });

    videoRef.current.srcObject =
      null;
  }
};

  const startCamera = async () => {

    try {

      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: true
        });

      if (videoRef.current) {
        videoRef.current.srcObject =
          stream;
      }

    } catch (error) {

      console.error(error);

      setMessage(
        "Cannot access camera"
      );
    }
  };

  useEffect(() => {

  console.log("Webcam mounted");

  startCamera();

  return () => {

    console.log("Webcam unmounted");

    stopCamera();

  };

}, []);

  const handleCheckin = async () => {

    const canvas =
      canvasRef.current;

    const video =
      videoRef.current;

    const context =
      canvas.getContext("2d");

    canvas.width =
      video.videoWidth;

    canvas.height =
      video.videoHeight;

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    canvas.toBlob(
      async (blob) => {

        const formData =
          new FormData();

        formData.append(
          "file",
          blob,
          "capture.jpg"
        );

              try {

          const token =
            localStorage.getItem(
              "access_token"
            );

          const userId =
            localStorage.getItem(
              "user_id"
            );
            console.log(
              "CHECKIN USER_ID:",
              userId
            );
          const response =
            await api.post(
              `/attendance/checkin?user_id=${userId}`,
              formData,
              {
                headers: {
                  Authorization:
                    `Bearer ${token}`
                }
              }
            );

          setMessage(
            response.data.message
          );

        } catch (error) {

          console.error(error);

          setMessage(
            "Check-in failed"
          );

        }

      },
      "image/jpeg"
    );
  };

  return (
    <div
      style={{
        padding: "30px"
      }}
    >
      <h1>
        Webcam Check-in
      </h1>

      <video
        ref={videoRef}
        autoPlay
        playsInline
        width="600"
        style={{
          borderRadius: "10px"
        }}
      />

      <br />
      <br />

      <button
        onClick={handleCheckin}
        style={{
          padding: "10px 20px",
          cursor: "pointer"
        }}
      >
        Check-in
      </button>

      <h3
        style={{
          color:
            message ===
            "Attendance Success"
              ? "green"
              : "red"
        }}
      >
        {message}
      </h3>

      <canvas
        ref={canvasRef}
        style={{
          display: "none"
        }}
      />

    </div>
  );
}

export default WebcamCheckin;