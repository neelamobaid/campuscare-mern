export default function StatusBadge({ status }) {
  return <span className={`badge ${status.replace(" ", "-").toLowerCase()}`}>{status}</span>;
}