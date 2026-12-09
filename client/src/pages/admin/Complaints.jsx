import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import api, { errorText } from "../../api";
import { CATEGORIES, STATUSES } from "../../constants";
import StatusBadge from "../../components/StatusBadge";

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/complaints")
      .then((res) => setComplaints(res.data))
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  }, []);

  const text = search.trim().toLowerCase();
  const shown = complaints.filter((c) =>
    (!status || c.status === status) &&
    (!category || c.category === category) &&
    (!text ||
      c.title.toLowerCase().includes(text) ||
      c.complaintId.toLowerCase().includes(text) ||
      c.student?.name.toLowerCase().includes(text))
  );

  if (loading) return <p className="muted">Loading...</p>;

  return (
    <>
      <header className="page-head">
        <div>
          <h1>All complaints</h1>
          <p className="muted">{shown.length} of {complaints.length} shown</p>
        </div>
      </header>

      <div className="filters">
        <label className="search">
          <Search size={16} />
          <input placeholder="Search title, ID or student" value={search}
            onChange={(e) => setSearch(e.target.value)} />
        </label>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th><th>Title</th><th>Student</th><th>Category</th>
              <th>Status</th><th>Assigned to</th><th>Date</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((c) => (
              <tr key={c._id}>
                <td><Link to={`/admin/complaints/${c._id}`}>{c.complaintId}</Link></td>
                <td>{c.title}</td>
                <td>{c.student?.name}</td>
                <td>{c.category}</td>
                <td><StatusBadge status={c.status} /></td>
                <td>{c.assignedTo?.name || <span className="muted">Unassigned</span>}</td>
                <td>{new Date(c.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr><td colSpan={7} className="muted">No complaints match.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}