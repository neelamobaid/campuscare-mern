import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import StudentLayout from "./components/StudentLayout";
import AdminLayout from "./components/AdminLayout";
import Dashboard from "./pages/student/Dashboard";
import NewComplaint from "./pages/student/NewComplaint";
import MyComplaints from "./pages/student/MyComplaints";
import ComplaintDetails from "./pages/student/ComplaintDetails";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminComplaints from "./pages/admin/Complaints";
import ComplaintManage from "./pages/admin/ComplaintManage";
import AdminUsers from "./pages/admin/Users";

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
        <Route path="new" element={<NewComplaint />} />
        <Route path="complaints" element={<MyComplaints />} />
        <Route path="complaints/:id" element={<ComplaintDetails />} />
      </Route>

      <Route path="/admin" element={only("admin", <AdminLayout />)}>
        <Route index element={<AdminDashboard />} />
        <Route path="complaints" element={<AdminComplaints />} />
        <Route path="complaints/:id" element={<ComplaintManage />} />
        <Route path="users" element={<AdminUsers />} />
      </Route>

      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
  );
}