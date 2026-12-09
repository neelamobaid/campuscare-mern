import { useCallback, useEffect, useState } from "react";
import api, { errorText } from "../../api";
import { useAuth } from "../../context/AuthContext";

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api.get("/admin/users")
      .then((res) => setUsers(res.data))
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const changeRole = async (u) => {
    setError("");
    try {
      await api.patch(`/admin/users/${u._id}`, { role: u.role === "admin" ? "student" : "admin" });
      load();
    } catch (err) {
      setError(errorText(err));
    }
  };

  if (loading) return <p className="muted">Loading...</p>;

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Users</h1>
          <p className="muted">{users.length} registered accounts</p>
        </div>
      </header>

      {error && <p className="error">{error}</p>}

      <div className="panel table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Student ID</th><th>Department</th><th>Role</th><th></th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.studentId}</td>
                <td>{u.department}</td>
                <td><span className={`role ${u.role}`}>{u.role}</span></td>
                <td>
                  {u._id !== me.id && (
                    <button className="ghost small" onClick={() => changeRole(u)}>
                      Make {u.role === "admin" ? "student" : "admin"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}