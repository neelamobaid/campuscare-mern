import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Star } from "lucide-react";
import api, { errorText } from "../../api";
import StatusBadge from "../../components/StatusBadge";

const when = (date) => new Date(date).toLocaleString();

export default function ComplaintDetails() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [error, setError] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [feedbackError, setFeedbackError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api.get(`/complaints/${id}`)
      .then((res) => setComplaint(res.data))
      .catch((err) => setError(errorText(err)));
  }, [id]);

  useEffect(load, [load]);

  const sendFeedback = async (e) => {
    e.preventDefault();
    setFeedbackError("");
    setBusy(true);
    try {
      await api.post(`/complaints/${id}/feedback`, { rating, comment });
      load();
    } catch (err) {
      setFeedbackError(errorText(err));
    }
    setBusy(false);
  };

  if (error) return <p className="error">{error}</p>;
  if (!complaint) return <p className="muted">Loading...</p>;

  const closed = complaint.status === "Resolved" || complaint.status === "Rejected";
  const hasFeedback = Boolean(complaint.feedback?.rating);

  return (
    <>
      <Link to="/student/complaints" className="back"><ArrowLeft size={16} /> My complaints</Link>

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

      <section className="panel">
        <h3>Description</h3>
        <p className="prose">{complaint.description}</p>
        <p className="muted">Submitted {when(complaint.createdAt)}</p>
      </section>

      {closed && (
        <section className="panel">
          <h3>{complaint.status === "Resolved" ? "How it was resolved" : "Why it was rejected"}</h3>
          <p className="prose">{complaint.resolutionNotes}</p>
          {complaint.assignedTo && <p className="muted">Handled by {complaint.assignedTo.name}</p>}
        </section>
      )}

      <section className="panel">
        <h3>Progress</h3>
        <ol className="timeline">
          {complaint.statusHistory.map((h) => (
            <li key={h._id}>
              <StatusBadge status={h.status} />
              <p className="prose">{h.note}</p>
              <span className="muted">
                {when(h.changedAt)}{h.changedBy && ` · ${h.changedBy.name}`}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {complaint.status === "Resolved" && (
        <section className="panel">
          <h3>Your feedback</h3>
          {hasFeedback ? (
            <>
              <div className="stars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={24} className={n <= complaint.feedback.rating ? "star on" : "star"} />
                ))}
              </div>
              {complaint.feedback.comment && <p className="prose">{complaint.feedback.comment}</p>}
              <p className="muted">Thank you. Sent {when(complaint.feedback.submittedAt)}</p>
            </>
          ) : (
            <form onSubmit={sendFeedback} className="feedback-form">
              <p className="muted">How did we do?</p>
              <div className="stars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} className="star-btn" onClick={() => setRating(n)}
                    aria-label={`${n} star${n > 1 ? "s" : ""}`}>
                    <Star size={28} className={n <= rating ? "star on" : "star"} />
                  </button>
                ))}
              </div>
              <textarea rows={3} maxLength={500} value={comment} placeholder="Any comments? (optional)"
                onChange={(e) => setComment(e.target.value)} />
              {feedbackError && <p className="error">{feedbackError}</p>}
              <button disabled={busy || rating === 0}>Send feedback</button>
            </form>
          )}
        </section>
      )}
    </>
  );
}