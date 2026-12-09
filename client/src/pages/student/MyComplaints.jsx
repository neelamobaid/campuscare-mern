import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorText } from "../../api";
import { STATUSES } from "../../constants";
import StatusBadge from "../../components/StatusBadge";

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/complaints/my")
      .then((res) => setComplaints(res.data))
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  }, []);

  const shown = filter === "All" ? complaints : complaints.filter((c) => c.status === filter);

  if (loading) return <p className="muted">Loading...</p>;

  return (
    <>
      <header className="page-head">
        <div>
          <h1>My complaints</h1>
          <p className="muted">Your complaint history and how each one ended.</p>
        </div>
      </header>

      <div className="chips">
        {["All", ...STATUSES].map((s) => (
          <button key={s} className={`chip ${filter === s ? "on" : ""}`} onClick={() => setFilter(s)}>
            {s}
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}

      {shown.length === 0 ? (
        <div className="empty"><p>No complaints to show here.</p></div>
      ) : (
        <div className="list">
          {shown.map((c) => (
            <Link to={`/student/complaints/${c._id}`} className="row" key={c._id}>
              <div className="row-main">
                <strong>{c.title}</strong>
                <span className="muted">
                  {c.complaintId} · {c.category} · {new Date(c.createdAt).toLocaleDateString()}
                </span>
              </div>
              <StatusBadge status={c.status} />
            </Link>
          ))}
        </div>
      )}
    </>
  );
}