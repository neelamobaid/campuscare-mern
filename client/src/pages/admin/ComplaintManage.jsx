import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Star } from "lucide-react";
import api, { errorText } from "../../api";
import StatusBadge from "../../components/StatusBadge";

// Same lifecycle the server enforces
const transitions = {
  Pending: ["In Progress", "Rejected"],
  "In Progress": ["Resolved", "Rejected"],
  Resolved: [],
  Rejected: []
};

const when = (date) => new Date(date).toLocaleString();

export default function ComplaintManage() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [admins, setAdmins] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [form, setForm] = useState({ status: "", adminNotes: "", resolutionNotes: "" });
  const [adminId, setAdminId] = useState("");

  const load = useCallback(() => {
    api.get(`/complaints/${id}`)
      .then((res) => {
        setComplaint(res.data);
        setForm({ status: "", adminNotes: res.data.adminNotes || "", resolutionNotes: "" });
        setAdminId(res.data.assignedTo?._id || "");
      })
      .catch((err) => setError(errorText(err)));
  }, [id]);

  useEffect(load, [load]);

  useEffect(() => {
    api.get("/admin/users")
      .then((res) => setAdmins(res.data.filter((u) => u.role === "admin")))
      .catch(() => setAdmins([]));
  }, []);

  const run = async (request, success) => {
    setMessage({ type: "", text: "" });
    try {
      await request();
      load();
      setMessage({ type: "success", text: success });
    } catch (err) {
      setMessage({ type: "error", text: errorText(err) });
    }
  };

  const updateStatus = (e) => {
    e.preventDefault();
    run(() => api.patch(`/complaints/${id}/status`, form), "Complaint updated");
  };

  const assign = (e) => {
    e.preventDefault();
    run(() => api.patch(`/complaints/${id}/assign`, { adminId }), "Complaint assigned");
  };

  if (error) return <p className="error">{error}</p>;
  if (!complaint) return <p className="muted">Loading...</p>;

  const next = transitions[complaint.status];
  const closing = form.status === "Resolved" || form.status === "Rejected";

  return (
    <>
      <Link to="/admin/complaints" className="back"><ArrowLeft size={16} /> All complaints</Link>

      <header className="page-head">
        <div>
          <h1>{complaint.title}</h1>
          <p className="muted">
            {complaint.complaintId} · {complaint.category}
            {complaint.location && ` · ${complaint.location}`}
          </p>
        </div>
        <StatusBadge status={complaint.status} />
      </header>

      {message.text && <p className={message.type}>{message.text}</p>}

      <div className="two-col">
        <div>
          <section className="panel">
            <h3>Complaint</h3>
            <p className="prose">{complaint.description}</p>
            <p className="muted">
              From {complaint.student?.name} ({complaint.student?.studentId}), {complaint.student?.department}
              <br />Submitted {when(complaint.createdAt)}
            </p>
          </section>

          <section className="panel">
            <h3>History</h3>
            <ol className="timeline">
              {complaint.statusHistory.map((h) => (
                <li key={h._id}>
                  <StatusBadge status={h.status} />
                  <p className="prose">{h.note}</p>
                  <span className="muted">{when(h.changedAt)}{h.changedBy && ` · ${h.changedBy.name}`}</span>
                </li>
              ))}
            </ol>
          </section>

          {complaint.feedback?.rating && (
            <section className="panel">
              <h3>Student feedback</h3>
              <div className="stars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={22} className={n <= complaint.feedback.rating ? "star on" : "star"} />
                ))}
              </div>
              {complaint.feedback.comment && <p className="prose">{complaint.feedback.comment}</p>}
            </section>
          )}
        </div>

        <div>
          <section className="panel">
            <h3>Assign</h3>
            {next.length === 0 ? (
              <p className="muted">This complaint is closed.</p>
            ) : (
              <form onSubmit={assign} className="stack">
                <select value={adminId} onChange={(e) => setAdminId(e.target.value)} required>
                  <option value="" disabled>Choose an admin</option>
                  {admins.map((a) => <option key={a._id} value={a._id}>{a.name}</option>)}
                </select>
                <button>Assign</button>
              </form>
            )}
            {complaint.assignedTo && <p className="muted">Currently: {complaint.assignedTo.name}</p>}
          </section>

          <section className="panel">
            <h3>Update status</h3>
            {next.length === 0 ? (
              <p className="muted">No further changes are possible.</p>
            ) : (
              <form onSubmit={updateStatus} className="stack">
                <select value={form.status} required
                  onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="" disabled>Move to...</option>
                  {next.map((s) => <option key={s}>{s}</option>)}
                </select>
                <textarea rows={3} maxLength={1000} placeholder="Internal notes (optional)"
                  value={form.adminNotes}
                  onChange={(e) => setForm({ ...form, adminNotes: e.target.value })} />
                {closing && (
                  <textarea rows={3} maxLength={1000} required
                    placeholder="Resolution notes (shown to the student)"
                    value={form.resolutionNotes}
                    onChange={(e) => setForm({ ...form, resolutionNotes: e.target.value })} />
                )}
                <button>Save</button>
              </form>
            )}
          </section>
        </div>
      </div>
    </>
  );
}