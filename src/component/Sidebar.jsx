import { NavLink, useNavigate } from "react-router-dom";

function Sidebar() {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("careerly_token");
    localStorage.removeItem("careerly_user");
    sessionStorage.removeItem("careerly_token");
    sessionStorage.removeItem("careerly_user");

    navigate("/login", { replace: true });
  }

  const links = [
    { to: "/dashboard", label: "▦ Dashboard" },
    { to: "/applications", label: "▤ My Applications" },
    { to: "/resume", label: "▧ Resume & Preparation" },
    { to: "/resume-builder", label: "✦ Resume Builder" },
    { to: "/ai-assistant", label: "🤖 AI Assistant" },
    { to: "/job-matcher", label: "🎯 AI Job Matcher" },
    { to: "/settings", label: "⚙ Settings" },
  ];

  return (
    <aside className="sidebar">
      <h2 className="dashboard-logo">
        Careerly<span>.</span>
      </h2>

      <p className="menu-heading">MENU</p>

      <nav>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => isActive ? "active" : ""}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <button type="button" onClick={handleLogout}>
          ↪ Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;