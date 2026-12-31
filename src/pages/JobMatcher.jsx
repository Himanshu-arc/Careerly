
import { useState } from "react";
import Sidebar from "../component/Sidebar";

const PDF_KEY = "careerly_uploaded_resume_text";
const BUILDER_KEY = "careerly_resume";

function buildResumeText(data) {
  if (!data) return "";

  const sections = [];

  if (data.name) sections.push(`Name: ${data.name}`);
  if (data.summary) sections.push(`Summary: ${data.summary}`);

  if (data.education?.length) {
    sections.push(
      "Education:\n" +
      data.education.map(item =>
        `${item.degree || ""} - ${item.college || ""} - ${item.year || ""}`
      ).join("\n")
    );
  }

  if (data.skills) sections.push(`Skills: ${data.skills}`);

  if (data.projects?.length) {
    sections.push(
      "Projects:\n" +
      data.projects.map(item =>
        `${item.name || ""}: ${item.description || ""}. Technologies: ${item.technologies || ""}`
      ).join("\n")
    );
  }

  if (data.experience?.length) {
    sections.push(
      "Experience:\n" +
      data.experience.map(item =>
        `${item.role || ""} at ${item.company || ""}. ${item.description || ""}`
      ).join("\n")
    );
  }

  if (data.certifications) {
    sections.push(`Certifications: ${data.certifications}`);
  }

  return sections.join("\n\n").trim();
}

function getResumeSources() {
  let pdfText = "";
  let builderText = "";

  try {
    pdfText = sessionStorage.getItem(PDF_KEY) || "";
  } catch {
    pdfText = "";
  }

  try {
    const savedResume = localStorage.getItem(BUILDER_KEY);

    if (savedResume) {
      builderText = buildResumeText(JSON.parse(savedResume));
    }
  } catch {
    builderText = "";
  }

  return { pdfText, builderText };
}

function JobMatcher() {
  const [sources, setSources] = useState(getResumeSources);

  const [selectedSource, setSelectedSource] = useState(() =>
    getResumeSources().pdfText ? "pdf" : "builder"
  );

  const [jobs, setJobs] = useState([]);
  const [rejectedJobs, setRejectedJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [sourceNotice, setSourceNotice] = useState("");

  const hasPdf = Boolean(sources.pdfText.trim());
  const hasBuilder = Boolean(sources.builderText.trim());

  const resumeText =
    selectedSource === "pdf"
      ? sources.pdfText
      : sources.builderText;

  function refreshSources() {
    const updated = getResumeSources();

    setSources(updated);

    if (selectedSource === "pdf" && !updated.pdfText && updated.builderText) {
      setSelectedSource("builder");
    }

    setJobs([]);
    setRejectedJobs([]);
    setError("");
    setMessage("");

    alert("Resume sources refreshed.");
  }

  async function handleSearch() {
    if (!resumeText || resumeText.trim().length < 50) {
      setError("Please connect a valid resume containing at least 50 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    setJobs([]);
    setSourceNotice("");

    try {
      const token =
        localStorage.getItem("careerly_token") ||
        sessionStorage.getItem("careerly_token");

      if (!token) {
        throw new Error("Your login session is missing. Please log in again.");
      }

      const response = await fetch(
        "http://https://careerly-rxyn.onrender.com/job-matcher/search",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            resume_text: resumeText
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Job search failed.");
      }

      setJobs(data.jobs || []);
      setRejectedJobs(data.rejected_jobs || []);
      setMessage(data.message || "");
      setSourceNotice(data.source_notice || "");

      if (data.jobs?.length === 0 && !data.message) {
        setMessage("No suitable job matches were found. Try again later.");
      }

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="dashboard">
      <Sidebar />

      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <h2>AI Job Matcher</h2>
            <p>
              Discover job opportunities matched with your resume.
            </p>
          </div>
        </header>

        {/* Resume Selection */}

        <section className="applications-table-card">

          <h3>1. Select Your Resume</h3>

          <p>
            Choose the resume Careerly should analyze for job opportunities.
          </p>

          <div style={{ margin: "20px 0" }}>
            <label htmlFor="resume-source">
              <strong>Resume source</strong>
            </label>

            <select
              id="resume-source"
              value={selectedSource}
              onChange={e => {
                setSelectedSource(e.target.value);
                setJobs([]);
                setRejectedJobs([]);
                setError("");
                setMessage("");
              }}
              style={{
                display: "block",
                width: "100%",
                maxWidth: "450px",
                padding: "12px",
                marginTop: "10px",
                borderRadius: "8px"
              }}
            >
              <option value="pdf">Uploaded PDF Resume</option>
              <option value="builder">Resume Builder</option>
            </select>
          </div>

          <div style={{ margin: "18px 0" }}>
            <p>
              <strong>Uploaded PDF:</strong>{" "}
              {hasPdf ? "Available" : "Not available"}
            </p>

            <p>
              <strong>Resume Builder:</strong>{" "}
              {hasBuilder ? "Available" : "Not available"}
            </p>
          </div>

          {resumeText.trim() ? (
            <p style={{ color: "green" }}>
              Resume connected successfully.
            </p>
          ) : (
            <p style={{ color: "crimson" }}>
              No resume data found. Please upload and analyze a PDF
              or save your resume in Resume Builder.
            </p>
          )}

          <button
            type="button"
            onClick={refreshSources}
            style={{
              padding: "10px 18px",
              marginTop: "10px",
              borderRadius: "8px",
              cursor: "pointer"
            }}
          >
            Refresh Resume Sources
          </button>

        </section>

        {/* Search Preferences */}

        <section
          className="applications-table-card"
          style={{ marginTop: "24px" }}
        >
          <h3>2. Job Search Preferences</h3>

          <ul>
            <li>India and international remote opportunities</li>
            <li>Internships and fresher / entry-level opportunities</li>
            <li>Remote opportunities from the connected Jobicy feed</li>
          </ul>

          <p style={{ color: "#777", fontSize: "13px" }}>
            Current source: Jobicy public remote jobs API.
            Office-based vacancies are not included yet.
          </p>

          <button
            type="button"
            onClick={handleSearch}
            disabled={loading || !resumeText.trim()}
            style={{
              padding: "13px 24px",
              marginTop: "12px",
              borderRadius: "9px",
              border: "none",
              background: loading ? "#888" : "#635bff",
              color: "white",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer"
            }}
          >
            {loading ? "Searching and analyzing..." : "Find Matching Jobs"}
          </button>

        </section>

        {/* Errors */}

        {error && (
          <section
            className="applications-table-card"
            style={{ marginTop: "24px", color: "crimson" }}
          >
            <strong>Search Error</strong>
            <p>{error}</p>
          </section>
        )}

        {/* Results */}

        <section
          style={{ marginTop: "28px" }}
        >
          <h3>3. Your Job Recommendations</h3>

          {loading && (
            <div className="applications-table-card">
              <p>Careerly is searching vacancies and comparing them with your resume.</p>
              <p>Please wait...</p>
            </div>
          )}

          {!loading && message && jobs.length === 0 && (
  <div className="applications-table-card" style={{ marginTop: "18px" }}>

    <h3>No Suitable Job Matches Found</h3>

    <p>{message}</p>

    {rejectedJobs.length > 0 ? (
      <>
        <div
          style={{
            marginTop: "22px",
            padding: "15px",
            borderRadius: "10px",
            background: "#fff8e7",
            border: "1px solid #f0dca8",
             color: "#3d3218"
          }}
        >
          <h4 style={{ marginTop: 0 }}>
            Why weren't these jobs recommended?
          </h4>

          <p style={{ marginBottom: 0 }}>
            Careerly analyzed {rejectedJobs.length} shortlisted job(s).
            These opportunities were not recommended because their
            requirements did not sufficiently match your resume.
          </p>
        </div>

        {rejectedJobs.map((job) => (
          <article
            key={job.job_id}
            style={{
              marginTop: "15px",
              padding: "18px",
              borderRadius: "10px",
              background: "#ffffff",
  color: "#1f2937"
            }}
          >
            <h4 style={{ margin: "0 0 8px" }}>
              {job.title}
            </h4>

            <p style={{ margin: "5px 0" }}>
              <strong>Company:</strong> {job.company}
            </p>

            <p style={{ margin: "5px 0" }}>
              <strong>Location:</strong> {job.location}
            </p>

            <div
              style={{
                marginTop: "12px",
                padding: "12px",
                borderRadius: "8px",
                background: "#f5f5f5"
              }}
            >
              <strong>Reason for not recommending:</strong>

              <p style={{ marginBottom: 0 }}>
                {job.reason}
              </p>
            </div>
          </article>
        ))}
      </>
    ) : (
      <p>
        No detailed rejection reasons were returned for this search.
        Try again when more suitable vacancies are available.
      </p>
    )}

    <p style={{ marginTop: "18px", color: "#777", fontSize: "13px" }}>
      This doesn't mean you are not qualified for other jobs.
      Careerly only recommends opportunities that sufficiently match
      the requirements and experience in your current resume.
    </p>

  </div>
)}

          {!loading && jobs.length > 0 && (
            <>
              <p>
                Found <strong>{jobs.length}</strong> matching opportunities.
              </p>

              {jobs.map((job, index) => (
                <article
                  key={job.job_id}
                  className="applications-table-card"
                  style={{
                    marginTop: "18px",
                    padding: "22px"
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: "15px",
                      flexWrap: "wrap"
                    }}
                  >
                    <div>
                      <h3 style={{ marginBottom: "6px" }}>
                        {job.title}
                      </h3>

                      <p style={{ margin: "5px 0" }}>
                        <strong>{job.company}</strong>
                      </p>

                      <p style={{ color: "#777", margin: "5px 0" }}>
                        📍 {job.location || "Location not specified"}
                      </p>

                      <p style={{ color: "#777", margin: "5px 0" }}>
                        {job.workplace_type || "Remote"} ·{" "}
                        {job.employment_type || "Not specified"}
                      </p>
                    </div>

                    <div
                      style={{
                        padding: "12px 16px",
                        borderRadius: "10px",
                        background: "#eef2ff",
                        color: "#4338ca",
                        textAlign: "center"
                      }}
                    >
                      <strong style={{ fontSize: "24px" }}>
                        {job.match_score}%
                      </strong>
                      <div style={{ fontSize: "12px" }}>
                        Resume Match
                      </div>
                    </div>
                  </div>

                  <hr style={{ margin: "18px 0", opacity: 0.2 }} />

                  <div>
                    <strong>Matched Skills</strong>

                    <div style={{ marginTop: "10px" }}>
                      {job.matched_skills?.length ? (
                        job.matched_skills.map((skill, i) => (
                          <span
                            key={i}
                            style={{
                              display: "inline-block",
                              padding: "6px 10px",
                              margin: "4px",
                              borderRadius: "6px",
                              background: "#e8f8ee",
                              color: "#16753b",
                              fontSize: "13px"
                            }}
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <p>No matched skills listed.</p>
                      )}
                    </div>
                  </div>

                  <div style={{ marginTop: "15px" }}>
                    <strong>Skills to Improve</strong>

                    <div style={{ marginTop: "10px" }}>
                      {job.missing_skills?.length ? (
                        job.missing_skills.map((skill, i) => (
                          <span
                            key={i}
                            style={{
                              display: "inline-block",
                              padding: "6px 10px",
                              margin: "4px",
                              borderRadius: "6px",
                              background: "#fff0e8",
                              color: "#b45309",
                              fontSize: "13px"
                            }}
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <p>No missing skills identified.</p>
                      )}
                    </div>
                  </div>

                  <div style={{ marginTop: "15px" }}>
                    <strong>AI Explanation</strong>
                    <p>{job.explanation}</p>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "12px",
                      marginTop: "20px"
                    }}
                  >
                    <span style={{ color: "#777", fontSize: "13px" }}>
                      Source: {job.source}
                    </span>

                    <a
                      href={job.job_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        padding: "11px 18px",
                        borderRadius: "8px",
                        background: "#635bff",
                        color: "white",
                        textDecoration: "none",
                        fontWeight: "600"
                      }}
                    >
                      View Job / Apply ↗
                    </a>
                  </div>

                </article>
              ))}

              {sourceNotice && (
                <p style={{ marginTop: "16px", color: "#777" }}>
                  {sourceNotice}
                </p>
              )}
            </>
          )}
        </section>

      </main>
    </div>
  );
}

export default JobMatcher;
