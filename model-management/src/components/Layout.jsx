import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Layout() {
  const { user, logout, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!isLoggedIn) return <Outlet />;

  return (
    <div className="app-layout">
      <nav className="navbar">
        <div className="nav-brand">ModelManagement</div>
        <div className="nav-links">
          <NavLink to="/" end>
            Home
          </NavLink>
          {user?.isManager && (
            <>
              <NavLink to="/create-model">Create Model</NavLink>
              <NavLink to="/create-manager">Create Manager</NavLink>
              <NavLink to="/create-job">Create Job</NavLink>
              <NavLink to="/jobs">All Jobs</NavLink>
            </>
          )}
          {!user?.isManager && <NavLink to="/my-jobs">My Jobs</NavLink>}
        </div>
        <div className="nav-user">
          <span>
            {user?.email} ({user?.isManager ? "Manager" : "Model"})
          </span>
          <button onClick={handleLogout} className="btn btn-logout">
            Logout
          </button>
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
