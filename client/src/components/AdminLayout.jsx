import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, ListChecks, Users, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/complaints", label: "Complaints", icon: ListChecks },
  { to: "/admin/users", label: "Users", icon: Users }
];

export default function AdminLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="shell theme-admin">
      <aside className="sidebar">
        <h2 className="brand">CampusCare</h2>
        <p className="muted tag">Admin console</p>
        <nav>
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="navlink">
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <p className="muted">{user.name}</p>
          <button className="ghost" onClick={logout}>
            <LogOut size={16} /> Log out
          </button>
        </div>
      </aside>
      <main className="content wide">
        <Outlet />
      </main>
    </div>
  );
}