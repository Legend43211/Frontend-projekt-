import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createManager } from "../services/api";

export default function CreateManagerPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const created = await createManager(form);
      setSuccess(
        `Manager "${created.firstName} ${created.lastName}" created successfully (ID: ${created.managerId})!`
      );
      setForm({ firstName: "", lastName: "", email: "", password: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h1>Create Manager</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      <form onSubmit={handleSubmit} className="card form-card">
        <div className="form-row">
          <div className="form-group">
            <label>First Name *</label>
            <input name="firstName" maxLength={64} value={form.firstName} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Last Name *</label>
            <input name="lastName" maxLength={32} value={form.lastName} onChange={handleChange} required />
          </div>
        </div>
        <div className="form-group">
          <label>Email *</label>
          <input name="email" type="email" maxLength={254} value={form.email} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Password *</label>
          <input name="password" type="password" maxLength={60} value={form.password} onChange={handleChange} required />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Creating..." : "Create Manager"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate("/")}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
