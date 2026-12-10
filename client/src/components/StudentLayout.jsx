import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, FilePlus, ClipboardList, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/student", label: "Home", icon: LayoutDashboard, end: true },
  { to: "/student/new", label: "New complaint", icon: FilePlus },
  { to: "/student/complaints", label: "My complaints", icon: ClipboardList }
];

export default function StudentLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="shell theme-student">
      <aside className="sidebar">
        <h2 className="brand">CampusCare</h2>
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
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}