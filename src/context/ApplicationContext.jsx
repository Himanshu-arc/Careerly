
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";
import { useLocation } from "react-router-dom";

const ApplicationContext = createContext();

const API_URL = "http://https://careerly-rxyn.onrender.com";

export function ApplicationProvider({ children }) {
  const [applications, setApplications] = useState([]);
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  function getToken() {
    return (
      localStorage.getItem("careerly_token") ||
      sessionStorage.getItem("careerly_token")
    );
  }

  async function apiRequest(endpoint, options = {}) {
    const token = getToken();

    if (!token) {
      throw new Error("Please log in again.");
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.detail || "Something went wrong.");
    }

    return data;
  }

  // Load applications from Neon
  async function fetchApplications() {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/applications");
      setApplications(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

 useEffect(() => {
  if (location.pathname === "/login" || location.pathname === "/register") {
    setApplications([]);
    setLoading(false);
    return;
  }

  if (getToken()) {
    fetchApplications();
  } else {
    setApplications([]);
    setLoading(false);
  }
}, [location.pathname]);

  // Add application
  async function addApplication(application) {
    const data = await apiRequest("/applications", {
      method: "POST",
      body: JSON.stringify(application),
    });

    setApplications((previous) => [data, ...previous]);
    return data;
  }

  // Update application
  async function updateApplication(id, updatedData) {
    const data = await apiRequest(`/applications/${id}`, {
      method: "PUT",
      body: JSON.stringify(updatedData),
    });

    setApplications((previous) =>
      previous.map((app) => app.id === id ? data : app)
    );

    return data;
  }

  // Delete application
  async function deleteApplication(id) {
    await apiRequest(`/applications/${id}`, {
      method: "DELETE",
    });

    setApplications((previous) =>
      previous.filter((app) => app.id !== id)
    );
  }

  return (
    <ApplicationContext.Provider
      value={{
        applications,
        loading,
        error,
        addApplication,
        updateApplication,
        deleteApplication,
        fetchApplications,
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
}

export function useApplications() {
  return useContext(ApplicationContext);
}
