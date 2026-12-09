import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errorText } from "../api";

const fields = {
  name: ["Full name", "text"],
  studentId: ["Student ID", "text"],
  department: ["Department", "text"],
  email: ["Email", "email"],
  password: ["Password", "password"]
};

export default function AuthPage({ mode }) {
  const isLogin = mode === "login";
  const names = isLogin ? ["email", "password"] : Object.keys(fields);
  const { submit } = useAuth();
  const [form, setForm] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await submit(`/auth/${mode}`, form);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <main className="auth">
      <form className="card" onSubmit={handleSubmit}>
        <h1>CampusCare</h1>
        <p className="muted">{isLogin ? "Log in to continue" : "Create your student account"}</p>
        {names.map((n) => (
          <label key={n}>
            {fields[n][0]}
            <input
              type={fields[n][1]}
              value={form[n] || ""}
              onChange={(e) => setForm({ ...form, [n]: e.target.value })}
              required
            />
          </label>
        ))}
        {error && <p className="error">{error}</p>}
        <button disabled={busy}>{isLogin ? "Log in" : "Register"}</button>
        <p className="muted">
          {isLogin
            ? <>New here? <Link to="/register">Register</Link></>
            : <>Have an account? <Link to="/login">Log in</Link></>}
        </p>
      </form>
    </main>
  );
}