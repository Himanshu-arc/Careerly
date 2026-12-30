
import { useState } from "react";
import { useApplications } from "../context/ApplicationContext";
import Sidebar from "../component/Sidebar";

function Dashboard() {
  const {
    applications,
    addApplication,
    loading,
    error,
  } = useApplications();

  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    company: "",
    role: "",
    date: "",
    status: "Applied",
  });

  // Calculate statistics
  const total = applications.length;

  const interviews = applications.filter(
    (app) => app.status === "Interview"
  ).length;

  const offers = applications.filter(
    (app) => app.status === "Offer"
  ).length;

  const rejections = applications.filter(
    (app) => app.status === "Rejected"
  ).length;

  const stats = [
    { title: "Total Applications", value: total, icon: "📄" },
    { title: "Interviews", value: interviews, icon: "🎯" },
    { title: "Offers Received", value: offers, icon: "🎉" },
    { title: "Rejections", value: rejections, icon: "📊" },
  ];

  // Handle input changes
  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  // Add application to database
  async function handleSubmit(e) {
    e.preventDefault();

    try {
      await addApplication(formData);

      setFormData({
        company: "",
        role: "",
        date: "",
        status: "Applied",
      });

      setShowForm(false);
      alert("Application saved successfully!");
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="dashboard">

      <Sidebar />

      <main className="dashboard-main">

        {loading && <p>Loading your applications...</p>}

        {error && (
          <p style={{ color: "#ff6b6b" }}>
            {error}
          </p>
        )}

        <header className="dashboard-header">
          <div>
            <h2>Dashboard</h2>
            <p>Track your career journey in one place.</p>
          </div>

          <div className="profile">
            <div className="avatar">U</div>
            <span>My Profile</span>
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <h1>Welcome to Careerly! 👋</h1>
            <p>
              Your career journey starts here.
              Let's find your next opportunity.
            </p>
          </div>

          <button
            className="add-job-btn"
            onClick={() => setShowForm(true)}
          >
            + Add Application
          </button>
        </section>

        {/* Add Application Form */}
        {showForm && (
          <section className="overview-card application-form-card">

            <div className="section-heading">
              <h3>Add New Application</h3>

              <button
                className="close-btn"
                onClick={() => setShowForm(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="job-form">

              <label>Company Name</label>
              <input
                type="text"
                name="company"
                placeholder="e.g. Google"
                value={formData.company}
                onChange={handleChange}
                required
              />

              <label>Job Role</label>
              <input
                type="text"
                name="role"
                placeholder="e.g. Software Developer"
                value={formData.role}
                onChange={handleChange}
                required
              />

              <label>Application Date</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />

              <label>Application Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>

              <button type="submit" className="add-job-btn">
                Save Application
              </button>

            </form>
          </section>
        )}

        {/* Statistics */}
        <section className="stats-grid">

          {stats.map((stat) => (
            <div className="stat-card" key={stat.title}>
              <p>{stat.icon} {stat.title}</p>
              <h2>{stat.value}</h2>
              <span>Based on your applications</span>
            </div>
          ))}

        </section>

        {/* Application Overview */}
        <section className="overview-card">

          <h3>Application Overview</h3>
          <p>Your application statistics at a glance.</p>

          {total === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📊</div>
              <h3>No application data yet</h3>
              <p>Add your first job application to see your progress.</p>
            </div>
          ) : (
            <div className="progress-list">

              {[
                {
                  name: "Applied",
                  count: applications.filter(
                    (a) => a.status === "Applied"
                  ).length,
                },
                { name: "Interview", count: interviews },
                { name: "Offers", count: offers },
                { name: "Rejected", count: rejections },
              ].map((item) => (
                <div className="progress-item" key={item.name}>

                  <div>
                    <span>{item.name}</span>
                    <span>{item.count}</span>
                  </div>

                  <div className="progress-bar">
                    <div
                      className={`progress-fill ${item.name.toLowerCase()}-fill`}
                      style={{
                        width: `${(item.count / total) * 100}%`,
                      }}
                    />
                  </div>

                </div>
              ))}

            </div>
          )}

        </section>

        {/* Recent Applications */}
        <section className="applications-card">

          <div className="section-heading">
            <div>
              <h3>Recent Applications</h3>
              <p>Your latest job applications.</p>
            </div>
          </div>

          {applications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📂</div>
              <h3>No applications yet</h3>
              <p>Start tracking your job applications with Careerly.</p>

              <button
                className="add-job-btn"
                onClick={() => setShowForm(true)}
              >
                + Add Your First Application
              </button>
            </div>
          ) : (
            <div className="application-list">

              {applications.slice(0, 5).map((job) => (
                <div className="application-row" key={job.id}>

                  <div className="company-info">
                    <div className="company-icon">
                      {job.company?.[0]?.toUpperCase() || "?"}
                    </div>

                    <div>
                      <h4>{job.company}</h4>
                      <p>{job.role}</p>
                    </div>
                  </div>

                  <span className="application-date">
                    {job.date}
                  </span>

                  <span className={`status ${job.status.toLowerCase()}`}>
                    {job.status}
                  </span>

                </div>
              ))}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default Dashboard;
