import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import StudentLayout from "./components/StudentLayout";
import Dashboard from "./pages/student/Dashboard";

// Temporary placeholders until we build these pages
const Soon = ({ title }) => <h1>{title} (coming next)</h1>;

function AdminHome() {
  const { user, logout } = useAuth();
  return (
    <main className="auth">
      <div className="card">
        <h1>Admin portal</h1>
        <p>Hello, {user.name}</p>
        <button onClick={logout}>Log out</button>
      </div>
    </main>
  );
}

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <p className="auth">Loading...</p>;

  const home = user ? `/${user.role}` : "/login";
  const guest = (page) => (user ? <Navigate to={home} replace /> : page);
  const only = (role, page) => (user?.role === role ? page : <Navigate to={home} replace />);

  return (
    <Routes>
      <Route path="/login" element={guest(<AuthPage key="login" mode="login" />)} />
      <Route path="/register" element={guest(<AuthPage key="register" mode="register" />)} />

      <Route path="/student" element={only("student", <StudentLayout />)}>
        <Route index element={<Dashboard />} />
        <Route path="new" element={<Soon title="Submit complaint" />} />
        <Route path="complaints" element={<Soon title="My complaints" />} />
        <Route path="complaints/:id" element={<Soon title="Complaint details" />} />
      </Route>

      <Route path="/admin/*" element={only("admin", <AdminHome />)} />
      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
  );
}