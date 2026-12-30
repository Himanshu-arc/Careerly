
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import MyApplications from "./pages/MyApplications";
import Resume from "./pages/Resume";
import ResumeBuilder from "./pages/ResumeBuilder";
import JobMatcher from "./pages/JobMatcher";

import ProtectedRoute from "./component/ProtectedRoute";
import SparkleCursor from "./component/SparkleCursor";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import { ApplicationProvider } from "./context/ApplicationContext";

import "./App.css";

function App() {
  return (
    <ApplicationProvider>
      <SparkleCursor />
      <Routes>
        {/* Public pages */}
        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route
  path="/reset-password"
  element={<ResetPassword />}
/>

        {/* Protected pages */}
        <Route element={<ProtectedRoute />}>
        
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/applications" element={<MyApplications />} />
          <Route path="/resume" element={<Resume />} />
          <Route path="/resume-builder" element={<ResumeBuilder />} />
          <Route path="/job-matcher" element={<JobMatcher />} />
        </Route>

        

        {/* Unknown routes */}
        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Routes>
    </ApplicationProvider>
  );
}

export default App;
