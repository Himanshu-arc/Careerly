import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Sidebar from "../component/Sidebar";
function Resume() {
  const [activeTab, setActiveTab] = useState("upload");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState("");

  const navigate = useNavigate();

  async function handleAnalyze() {
    if (!file) {
      setError("Please select a PDF resume first.");
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        "http://https://careerly-rxyn.onrender.com/analyze-resume",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Resume analysis failed.");
      }

     setAnalysis(data.ai_analysis);

// Save extracted resume text for AI Job Matcher
if (data.extracted_text) {
  sessionStorage.setItem(
    "careerly_uploaded_resume_text",
    data.extracted_text
  );
}

    } catch (err) {
      setError(err.message || "Unable to connect to Careerly backend.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="resume-page">
     <Sidebar /> 

      <main className="resume-main">

        <header className="dashboard-header">
          <div>
            <h2>Resume & Preparation</h2>
            <p>Build your resume and discover career opportunities with AI.</p>
          </div>
        </header>

        <section className="resume-welcome">
          <div>
            <h1>Build Your Career with AI ✨</h1>
            <p>
              Create a professional resume, analyse your skills
              and discover opportunities that match your profile.
            </p>
          </div>
          <div className="resume-emoji">📄</div>
        </section>

        <section className="resume-options">

          <div
            className={`resume-option ${activeTab === "upload" ? "selected" : ""}`}
            onClick={() => setActiveTab("upload")}
          >
            <div className="option-icon">📤</div>
            <h3>Upload Existing Resume</h3>
            <p>Already have a resume? Upload your PDF and let AI analyse it.</p>
            <button type="button">Upload Resume</button>
          </div>

          <div
            className={`resume-option ${activeTab === "create" ? "selected" : ""}`}
            onClick={() => setActiveTab("create")}
          >
            <div className="option-icon">✍️</div>
            <h3>Create New Resume</h3>
            <p>Start from scratch and build a professional resume step by step.</p>
            <button type="button">Build Resume</button>
          </div>

        </section>

        <section className="resume-workspace">

          {activeTab === "upload" ? (
            <>
              <h3>Upload Your Resume</h3>
              <p className="workspace-description">
                Select your existing resume in PDF format.
              </p>

              <label className="upload-area">
                <div className="upload-icon">☁️</div>
                <h3>Choose your resume</h3>
                <p>Click here to select a PDF file</p>
                <span>PDF files only</span>

                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  hidden
                  onChange={(e) => {
                    const selected = e.target.files[0];

                    setAnalysis("");
                    setError("");
                     sessionStorage.removeItem("careerly_uploaded_resume_text");
                    if (selected && selected.type === "application/pdf") {
                      setFile(selected);
                    } else {
                      setFile(null);
                      alert("Please select a PDF file.");
                    }
                  }}
                />
              </label>

              {file && (
                <div className="selected-file">
                  📄 {file.name}
                  <button
                    type="button"
                    onClick={() => {
                      setFile(null);
                      setAnalysis("");
                      setError("");
                       sessionStorage.removeItem("careerly_uploaded_resume_text");
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}

              <button
                className="analyze-btn"
                disabled={!file || loading}
                onClick={handleAnalyze}
              >
                {loading ? "Analysing Your Resume..." : "Analyse My Resume →"}
              </button>

              {error && (
                <div className="resume-error">
                  ❌ {error}
                </div>
              )}

              {analysis && (
                <div className="resume-analysis">
                  <h2>🤖 Your AI Resume Analysis</h2>
                  <div className="analysis-content">
                     <ReactMarkdown remarkPlugins={[remarkGfm]}>
                     {analysis}
                      </ReactMarkdown>
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              <h3>Create Your Professional Resume</h3>
              <p className="workspace-description">
                We'll collect your information and generate a professional resume.
              </p>

              <div className="builder-placeholder">
                <div>📝</div>
                <h3>Resume Builder</h3>
                <p>
                  Your personal details, education, skills, projects
                  and experience will be added here.
                </p>
                <button
                  className="analyze-btn"
                  onClick={() => navigate("/resume-builder")}
                >
                  Start Building →
                </button>
              </div>
            </>
          )}

        </section>

      </main>
    </div>
  );
}

export default Resume;