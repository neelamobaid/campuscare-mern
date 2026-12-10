import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";
import api, { errorText } from "../../api";
import StatusBadge from "../../components/StatusBadge";

const COLORS = {
  Pending: "#f2cc0c",
  "In Progress": "#5794f2",
  Resolved: "#73bf69",
  Rejected: "#f2495c"
};

const tip = {
  contentStyle: { background: "#181b1f", border: "1px solid #2c3235", borderRadius: 2, fontSize: 12 },
  itemStyle: { color: "#d8d9da" },
  labelStyle: { color: "#d8d9da" }
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState(null);

  const load = useCallback(() => {
    api.get("/admin/dashboard")
      .then((res) => {
        setStats(res.data);
        setUpdated(new Date());
        setError("");
      })
      .catch((err) => setError(errorText(err)));
  }, []);

  // Load now, then refresh every 30 seconds
  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, [load]);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p className="muted">Loading...</p>;

  const pct = (n) => (stats.total ? Math.round((n / stats.total) * 100) : 0);

  const statusData = [
    { name: "Pending", value: stats.pending },
    { name: "In Progress", value: stats.inProgress },
    { name: "Resolved", value: stats.resolved },
    { name: "Rejected", value: stats.rejected }
  ];
  const panels = [{ name: "Total", value: stats.total, color: "#d8d9da" }, ...statusData.map((s) => ({ ...s, color: COLORS[s.name] }))];
  const categoryData = stats.categories.map((c) => ({ name: c._id, count: c.count }));

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Complaints overview</h1>
          <p className="muted">All categories, all time</p>
        </div>
        <div className="toolbar">
          <span className="live"><i /> Live</span>
          <span className="muted">Updated {updated.toLocaleTimeString()}</span>
          <button className="ghost" onClick={load}><RefreshCw size={14} /> Refresh</button>
        </div>
      </header>

      <section className="sp-row">
        {panels.map((p) => (
          <div className="sp" key={p.name}>
            <span className="sp-label">{p.name}</span>
            <span className="sp-value" style={{ color: p.color }}>{p.value}</span>
            <div className="sp-bar"><i style={{ width: `${pct(p.value)}%`, background: p.color }} /></div>
          </div>
        ))}
      </section>

      <section className="gp-grid">
        <div className="gp">
          <div className="gp-head">Status distribution</div>
          <div className="gp-body">
            {stats.total === 0 ? <p className="muted">No data yet.</p> : (
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={68}
                      outerRadius={92} paddingAngle={1} stroke="none">
                      {statusData.map((s) => <Cell key={s.name} fill={COLORS[s.name]} />)}
                    </Pie>
                    <Tooltip {...tip} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <strong>{pct(stats.resolved)}%</strong>
                  <span>resolved</span>
                </div>
              </div>
            )}
            <div className="lg">
              {statusData.map((s) => (
                <div className="lg-row" key={s.name}>
                  <span><i style={{ background: COLORS[s.name] }} /> {s.name}</span>
                  <span>{s.value} <em>{pct(s.value)}%</em></span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="gp">
          <div className="gp-head">Complaints by category</div>
          <div className="gp-body">
            {categoryData.length === 0 ? <p className="muted">No data yet.</p> : (
              <ResponsiveContainer width="100%" height={Math.max(260, categoryData.length * 44)}>
                <BarChart data={categoryData} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <CartesianGrid stroke="#2c3235" strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} stroke="#7e848b" fontSize={11} />
                  <YAxis type="category" dataKey="name" width={150} stroke="#d8d9da" fontSize={12}
                    tickLine={false} axisLine={false} />
                  <Tooltip {...tip} cursor={{ fill: "#22252b" }} />
                  <Bar dataKey="count" fill="#5794f2" barSize={14} radius={[0, 2, 2, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      <section className="gp">
        <div className="gp-head">
          <span>Recent complaints</span>
          <Link to="/admin/complaints">View all</Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>ID</th><th>Title</th><th>Student</th><th>Category</th><th>Status</th><th>Created</th></tr>
            </thead>
            <tbody>
              {stats.recentComplaints.map((c) => (
                <tr key={c._id}>
                  <td><Link to={`/admin/complaints/${c._id}`}>{c.complaintId}</Link></td>
                  <td>{c.title}</td>
                  <td>{c.student?.name}</td>
                  <td>{c.category}</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td className="muted">{new Date(c.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}