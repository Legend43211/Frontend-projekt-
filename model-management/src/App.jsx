import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import CreateModelPage from "./pages/CreateModelPage";
import CreateManagerPage from "./pages/CreateManagerPage";
import CreateJobPage from "./pages/CreateJobPage";
import { JobsListPage, ModelJobsPage } from "./pages/PlaceholderPages";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            {/* Public */}
            <Route path="/login" element={<LoginPage />} />

            {/* Protected – any logged-in user */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />

            {/* Manager-only routes (Burak) */}
            <Route
              path="/create-model"
              element={
                <ProtectedRoute requireManager>
                  <CreateModelPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/create-manager"
              element={
                <ProtectedRoute requireManager>
                  <CreateManagerPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/create-job"
              element={
                <ProtectedRoute requireManager>
                  <CreateJobPage />
                </ProtectedRoute>
              }
            />

            {/* Manager: All Jobs (Izzet) */}
            <Route
              path="/jobs"
              element={
                <ProtectedRoute requireManager>
                  <JobsListPage />
                </ProtectedRoute>
              }
            />

            {/* Model: My Jobs (Izzet) */}
            <Route
              path="/my-jobs"
              element={
                <ProtectedRoute requireModel>
                  <ModelJobsPage />
                </ProtectedRoute>
              }
            />

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
