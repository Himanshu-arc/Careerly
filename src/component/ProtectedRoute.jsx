
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";

function ProtectedRoute() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    async function verifyUser() {
      const token =
        localStorage.getItem("careerly_token") ||
        sessionStorage.getItem("careerly_token");

      if (!token) {
        setStatus("unauthorized");
        return;
      }

      try {
        const response = await fetch("http://https://careerly-rxyn.onrender.com/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          localStorage.removeItem("careerly_token");
          localStorage.removeItem("careerly_user");
          sessionStorage.removeItem("careerly_token");
          sessionStorage.removeItem("careerly_user");
          setStatus("unauthorized");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to verify your account.");
        }

        setStatus("authorized");
      } catch (error) {
        setStatus("error");
      }
    }

    verifyUser();
  }, []);

  if (status === "checking") {
    return <div className="auth-loading">Verifying your login...</div>;
  }

  if (status === "unauthorized") {
    return <Navigate to="/login" replace />;
  }

  if (status === "error") {
    return (
      <div className="auth-loading">
        <p>Unable to connect to Careerly server.</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
