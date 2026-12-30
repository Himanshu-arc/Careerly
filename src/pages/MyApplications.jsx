
import { useState } from "react";
import { useApplications } from "../context/ApplicationContext";
import Sidebar from "../component/Sidebar";

function MyApplications() {
  
  const { applications, updateApplication, deleteApplication, loading,
  error, } =
    useApplications();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});

  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      app.company.toLowerCase().includes(search.toLowerCase()) ||
      app.role.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || app.status === filter;

    return matchesSearch && matchesFilter;
  });

  function startEdit(app) {
    setEditingId(app.id);
    setEditData({
      company: app.company,
      role: app.role,
      date: app.date,
      status: app.status
    });
  }

  function saveEdit(id) {
    updateApplication(id, editData);
    setEditingId(null);
  }

  function handleEditChange(e) {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value
    });
  }

  function handleDelete(id) {
    if (window.confirm("Are you sure you want to delete this application?")) {
      deleteApplication(id);
    }
  }

  return (
    <div className="applications-page">
     <Sidebar />
     {loading && <p>Loading applications...</p>}

{error && (
  <p style={{ color: "#ff6b6b" }}>{error}</p>
)}

      <main className="applications-main">
        <header className="dashboard-header">
          <div>
            <h2>My Applications</h2>
            <p>Manage and track your job applications.</p>
          </div>
        </header>

        <section className="applications-toolbar">
          <input
            type="text"
            placeholder="Search company or job role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Applied">Applied</option>
            <option value="Interview">Interview</option>
            <option value="Offer">Offer</option>
            <option value="Rejected">Rejected</option>
          </select>
        </section>

        <section className="applications-table-card">
          <div className="section-heading">
            <h3>All Applications</h3>
            <span>{filteredApplications.length} applications</span>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📂</div>
              <h3>No applications found</h3>
              <p>
                {applications.length === 0
                  ? "Add your first application from the Dashboard."
                  : "Try changing your search or filter."}
              </p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="applications-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Job Role</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredApplications.map((app) => (
                    <tr key={app.id}>
                      {editingId === app.id ? (
                        <>
                          <td>
                            <input
                              name="company"
                              value={editData.company}
                              onChange={handleEditChange}
                            />
                          </td>

                          <td>
                            <input
                              name="role"
                              value={editData.role}
                              onChange={handleEditChange}
                            />
                          </td>

                          <td>
                            <input
                              type="date"
                              name="date"
                              value={editData.date}
                              onChange={handleEditChange}
                            />
                          </td>

                          <td>
                            <select
                              name="status"
                              value={editData.status}
                              onChange={handleEditChange}
                            >
                              <option>Applied</option>
                              <option>Interview</option>
                              <option>Offer</option>
                              <option>Rejected</option>
                            </select>
                          </td>

                          <td>
                            <button
                              className="action-btn save-btn"
                              onClick={() => saveEdit(app.id)}
                            >
                              Save
                            </button>

                            <button
                              className="action-btn cancel-btn"
                              onClick={() => setEditingId(null)}
                            >
                              Cancel
                            </button>
                          </td>
                        </>
                      ) : (
                        <>
                          <td>{app.company}</td>
                          <td>{app.role}</td>
                          <td>{app.date}</td>

                          <td>
                            <span className={`status-badge ${app.status.toLowerCase()}`}>
                              {app.status}
                            </span>
                          </td>

                          <td>
                            <button
                              className="action-btn edit-btn"
                              onClick={() => startEdit(app)}
                            >
                              Edit
                            </button>

                            <button
                              className="action-btn delete-btn"
                              onClick={() => handleDelete(app.id)}
                            >
                              Delete
                            </button>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default MyApplications;
