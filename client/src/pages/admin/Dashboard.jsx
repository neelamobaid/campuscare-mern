import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";
import api, { errorText } from "../../api";
import StatusBadge from "../../components/StatusBadge";

const COLORS = {
  Pending: "#f0b43c",
  "In Progress": "#87A4DE",
  Resolved: "#5ac878",
  Rejected: "#f06e6e"
};

const tip = {
  contentStyle: { background: "#0E1609", border: "1px solid #2E462B", borderRadius: 8 },
  itemStyle: { color: "#D5DAE3" }
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/admin/dashboard")
      .then((res) => setStats(res.data))
      .catch((err) => setError(errorText(err)));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p className="muted">Loading...</p>;

  const statusData = [
    { name: "Pending", value: stats.pending },
    { name: "In Progress", value: stats.inProgress },
    { name: "Resolved", value: stats.resolved },
    { name: "Rejected", value: stats.rejected }
  ];
  const categoryData = stats.categories.map((c) => ({ name: c._id, count: c.count }));

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Overview</h1>
          <p className="muted">Live complaint statistics across the campus.</p>
        </div>
      </header>

      <section className="kpis">
        <div className="kpi" style={{ borderTopColor: "#D5DAE3" }}>
          <span className="muted">Total</span>
          <strong>{stats.total}</strong>
        </div>
        {statusData.map((s) => (
          <div className="kpi" key={s.name} style={{ borderTopColor: COLORS[s.name] }}>
            <span className="muted">{s.name}</span>
            <strong>{s.value}</strong>
          </div>
        ))}
      </section>

      <section className="charts">
        <div className="panel">
          <h3>Status distribution</h3>
          {stats.total === 0 ? <p className="muted">No data yet.</p> : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={60}
                  outerRadius={95} paddingAngle={2} stroke="none">
                  {statusData.map((s) => <Cell key={s.name} fill={COLORS[s.name]} />)}
                </Pie>
                <Tooltip {...tip} />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="legend">
            {statusData.map((s) => (
              <span key={s.name}><i style={{ background: COLORS[s.name] }} /> {s.name}</span>
            ))}
          </div>
        </div>

        <div className="panel">
          <h3>Complaints by category</h3>
          {categoryData.length === 0 ? <p className="muted">No data yet.</p> : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid stroke="#2E462B" horizontal={false} />
                <XAxis type="number" allowDecimals={false} stroke="#5C6D5E" />
                <YAxis type="category" dataKey="name" width={150} stroke="#D5DAE3" fontSize={12} />
                <Tooltip {...tip} cursor={{ fill: "#2E462B" }} />
                <Bar dataKey="count" fill="#87A4DE" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section className="panel">
        <div className="section-head">
          <h3>Recent complaints</h3>
          <Link to="/admin/complaints">View all</Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>ID</th><th>Title</th><th>Student</th><th>Category</th><th>Status</th></tr>
            </thead>
            <tbody>
              {stats.recentComplaints.map((c) => (
                <tr key={c._id}>
                  <td><Link to={`/admin/complaints/${c._id}`}>{c.complaintId}</Link></td>
                  <td>{c.title}</td>
                  <td>{c.student?.name}</td>
                  <td>{c.category}</td>
                  <td><StatusBadge status={c.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}