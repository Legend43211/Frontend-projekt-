import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createJob } from "../services/api";

export default function CreateJobPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    customer: "",
    startDate: "",
    days: "",
    location: "",
    comments: "",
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
      const payload = {
        ...form,
        startDate: new Date(form.startDate).toISOString(),
        days: form.days ? parseInt(form.days, 10) : 1,
      };
      const created = await createJob(payload);
      setSuccess(
        `Job for "${created.customer}" created successfully (ID: ${created.jobId})!`
      );
      setForm({ customer: "", startDate: "", days: "", location: "", comments: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h1>Create Job</h1>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      <form onSubmit={handleSubmit} className="card form-card">
        <div className="form-group">
          <label>Customer *</label>
          <input name="customer" maxLength={64} value={form.customer} onChange={handleChange} required />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Start Date *</label>
            <input name="startDate" type="date" value={form.startDate} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Days *</label>
            <input name="days" type="number" min="1" value={form.days} onChange={handleChange} required />
          </div>
        </div>
        <div className="form-group">
          <label>Location *</label>
          <input name="location" maxLength={128} value={form.location} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Comments</label>
          <textarea name="comments" maxLength={2000} value={form.comments} onChange={handleChange} rows={3} />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Creating..." : "Create Job"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate("/")}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
