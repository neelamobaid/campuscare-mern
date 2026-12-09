import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageSquareHeart, Plus } from "lucide-react";
import api, { errorText } from "../../api";
import { useAuth } from "../../context/AuthContext";
import StatusBadge from "../../components/StatusBadge";

const stats = ["Pending", "In Progress", "Resolved", "Rejected"];

const greeting = () => {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
};

export default function Dashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/complaints/my")
      .then((res) => setComplaints(res.data))
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  }, []);

  const count = (status) => complaints.filter((c) => c.status === status).length;
  const needFeedback = complaints.filter((c) => c.status === "Resolved" && !c.feedback?.rating);

  if (loading) return <p className="muted">Loading...</p>;

  return (
    <>
      <header className="page-head">
        <div>
          <h1>{greeting()}, {user.name.split(" ")[0]}</h1>
          <p className="muted">Here is where your complaints stand.</p>
        </div>
        <Link to="/student/new" className="btn">
          <Plus size={18} /> New complaint
        </Link>
      </header>

      {error && <p className="error">{error}</p>}

      <section className="stats">
        {stats.map((status) => (
          <div className="stat" key={status}>
            <span className="stat-number">{count(status)}</span>
            <StatusBadge status={status} />
          </div>
        ))}
      </section>

      {needFeedback.length > 0 && (
        <Link to={`/student/complaints/${needFeedback[0]._id}`} className="banner">
          <MessageSquareHeart size={22} />
          <span>
            {needFeedback.length} resolved complaint{needFeedback.length > 1 ? "s are" : " is"} waiting
            for your feedback
          </span>
        </Link>
      )}

      <section>
        <div className="section-head">
          <h2>Recent complaints</h2>
          <Link to="/student/complaints">See all</Link>
        </div>

        {complaints.length === 0 ? (
          <div className="empty">
            <p>You have not submitted any complaints yet.</p>
            <Link to="/student/new" className="btn">Submit your first one</Link>
          </div>
        ) : (
          <div className="list">
            {complaints.slice(0, 5).map((c) => (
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
      </section>
    </>
  );
}