import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createModel } from "../services/api";

const INITIAL_FORM = {
  firstName: "",
  lastName: "",
  email: "",
  phoneNo: "",
  addressLine1: "",
  addressLine2: "",
  zip: "",
  city: "",
  country: "",
  birthDate: "",
  nationality: "",
  height: "",
  shoeSize: "",
  hairColor: "",
  eyeColor: "",
  comments: "",
  password: "",
};

export default function CreateModelPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL_FORM);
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
        birthDate: form.birthDate
          ? new Date(form.birthDate).toISOString()
          : new Date("2000-01-01").toISOString(),
        height: String(form.height ?? ""),
        shoeSize: String(form.shoeSize ?? ""),
      };
      const created = await createModel(payload);
      setSuccess(
        `Model "${created.firstName} ${created.lastName}" created successfully (ID: ${created.modelId})!`
      );
      setForm(INITIAL_FORM);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <h1>Create Model</h1>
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
        <div className="form-row">
          <div className="form-group">
            <label>Email *</label>
            <input name="email" type="email" maxLength={254} value={form.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input name="phoneNo" maxLength={12} value={form.phoneNo} onChange={handleChange} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Address Line 1</label>
            <input name="addressLine1" maxLength={64} value={form.addressLine1} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Address Line 2</label>
            <input name="addressLine2" maxLength={64} value={form.addressLine2} onChange={handleChange} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Zip</label>
            <input name="zip" maxLength={9} value={form.zip} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>City</label>
            <input name="city" maxLength={64} value={form.city} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Country</label>
            <input name="country" maxLength={64} value={form.country} onChange={handleChange} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Birth Date</label>
            <input name="birthDate" type="date" value={form.birthDate} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Nationality</label>
            <input name="nationality" maxLength={64} value={form.nationality} onChange={handleChange} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Height (m or cm)</label>
            <input name="height" value={form.height} onChange={handleChange} placeholder="e.g. 1.78" />
          </div>
          <div className="form-group">
            <label>Shoe Size</label>
            <input name="shoeSize" value={form.shoeSize} onChange={handleChange} placeholder="e.g. 39" />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Hair Color</label>
            <input name="hairColor" maxLength={32} value={form.hairColor} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Eye Color</label>
            <input name="eyeColor" maxLength={32} value={form.eyeColor} onChange={handleChange} />
          </div>
        </div>
        <div className="form-group">
          <label>Comments</label>
          <textarea name="comments" maxLength={1000} value={form.comments} onChange={handleChange} rows={3} />
        </div>
        <div className="form-group">
          <label>Password *</label>
          <input name="password" type="password" maxLength={60} value={form.password} onChange={handleChange} required />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Creating..." : "Create Model"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate("/")}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
