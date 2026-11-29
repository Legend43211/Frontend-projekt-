import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="page">
      <h1>ModelManagement</h1>
      <p className="subtitle">
        Logged in as {user?.email} ({user?.isManager ? "Manager" : "Model"})
      </p>

      {user?.isManager ? (
        <ul className="dashboard-list">
          <li>
            <Link to="/create-model" className="dashboard-link">
              <strong>Create Model</strong>
              <span>Register a new model</span>
            </Link>
          </li>
          <li>
            <Link to="/create-manager" className="dashboard-link">
              <strong>Create Manager</strong>
              <span>Add a new manager account</span>
            </Link>
          </li>
          <li>
            <Link to="/create-job" className="dashboard-link">
              <strong>Create Job</strong>
              <span>Create a new job</span>
            </Link>
          </li>
          <li>
            <Link to="/jobs" className="dashboard-link">
              <strong>All Jobs</strong>
              <span>View jobs, models and expenses</span>
            </Link>
          </li>
        </ul>
      ) : (
        <ul className="dashboard-list">
          <li>
            <Link to="/my-jobs" className="dashboard-link">
              <strong>My Jobs</strong>
              <span>View assigned jobs and add expenses</span>
            </Link>
          </li>
        </ul>
      )}
    </div>
  );
}
