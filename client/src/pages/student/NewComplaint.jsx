import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errorText } from "../../api";
import { CATEGORIES } from "../../constants";

export default function NewComplaint() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: "", category: "", location: "", description: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await api.post("/complaints", form);
      navigate(`/student/complaints/${res.data.complaint._id}`);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <>
      <header className="page-head">
        <div>
          <h1>New complaint</h1>
          <p className="muted">Tell us what is wrong and where. We will keep you updated.</p>
        </div>
      </header>

      <form className="form-card" onSubmit={handleSubmit}>
        <label>
          Category
          <select value={form.category} onChange={set("category")} required>
            <option value="" disabled>Choose a category</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>

        <label>
          Title
          <input value={form.title} onChange={set("title")} maxLength={100}
            placeholder="e.g. Projector not working" required />
        </label>

        <label>
          Location (optional)
          <input value={form.location} onChange={set("location")} maxLength={100}
            placeholder="e.g. Room 12, Block B" />
        </label>

        <label>
          Description
          <textarea rows={6} value={form.description} onChange={set("description")}
            maxLength={1000} placeholder="Describe the problem in detail" required />
          <span className="muted counter">{form.description.length} / 1000</span>
        </label>

        {error && <p className="error">{error}</p>}
        <button disabled={busy}>{busy ? "Submitting..." : "Submit complaint"}</button>
      </form>
    </>
  );
}