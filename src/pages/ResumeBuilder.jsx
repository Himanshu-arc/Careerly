
import { useState } from "react";
import Sidebar from "../component/Sidebar";
const initialData = {
  name: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  summary: "",
  education: [
    { degree: "", college: "", year: "", grade: "" }
  ],
  skills: "",
  projects: [
    { name: "", description: "", technologies: "" }
  ],
  experience: [
    { role: "", company: "", duration: "", description: "" }
  ],
  certifications: ""
};

function ResumeBuilder() {
  const [data, setData] = useState(() => {
    const saved = localStorage.getItem("careerly_resume");
    return saved ? JSON.parse(saved) : initialData;
  });

  function handleChange(e) {
    setData({ ...data, [e.target.name]: e.target.value });
  }

  function handleArrayChange(section, index, field, value) {
    const updated = [...data[section]];
    updated[index] = { ...updated[index], [field]: value };
    setData({ ...data, [section]: updated });
  }

  function addItem(section, template) {
    setData({
      ...data,
      [section]: [...data[section], { ...template }]
    });
  }

  function removeItem(section, index) {
    setData({
      ...data,
      [section]: data[section].filter((_, i) => i !== index)
    });
  }

  function saveResume() {
    localStorage.setItem("careerly_resume", JSON.stringify(data));
    alert("Resume saved successfully!");
  }

  const educationTemplate = {
    degree: "", college: "", year: "", grade: ""
  };

  const projectTemplate = {
    name: "", description: "", technologies: ""
  };

  const experienceTemplate = {
    role: "", company: "", duration: "", description: ""
  };

  return (
    <div className="builder-page">
    
      <header className="builder-topbar">
        <a href="/resume" className="builder-brand">← Careerly</a>

        <div className="builder-actions">
          <button className="save-resume-btn" onClick={saveResume}>
            Save Resume
          </button>
          <button
            className="download-resume-btn"
            onClick={() => window.print()}
          >
            Download PDF
          </button>
        </div>
      </header>

      <div className="builder-layout">

        {/* LEFT: EDITOR */}

        <section className="resume-editor">
          <div className="editor-heading">
            <h2>Resume Builder</h2>
            <p>Enter your details to create your professional resume.</p>
          </div>

          <div className="editor-section">
            <h3>01. Personal Information</h3>

            <div className="editor-grid">
              <input name="name" placeholder="Full Name"
                value={data.name} onChange={handleChange} />
              <input name="email" placeholder="Email Address"
                value={data.email} onChange={handleChange} />
              <input name="phone" placeholder="Phone Number"
                value={data.phone} onChange={handleChange} />
              <input name="location" placeholder="City, Country"
                value={data.location} onChange={handleChange} />
              <input name="linkedin" placeholder="LinkedIn URL"
                value={data.linkedin} onChange={handleChange} />
              <input name="github" placeholder="GitHub / Portfolio URL"
                value={data.github} onChange={handleChange} />
            </div>
          </div>

          <div className="editor-section">
            <h3>02. Professional Summary</h3>
            <textarea
              name="summary"
              placeholder="Write a short introduction about yourself..."
              value={data.summary}
              onChange={handleChange}
              rows="4"
            />
          </div>

          <div className="editor-section">
            <h3>03. Education</h3>

            {data.education.map((item, index) => (
              <div className="repeat-form" key={index}>
                <input placeholder="Degree (e.g. B.Tech Computer Science)"
                  value={item.degree}
                  onChange={e => handleArrayChange("education", index, "degree", e.target.value)} />

                <input placeholder="College / University"
                  value={item.college}
                  onChange={e => handleArrayChange("education", index, "college", e.target.value)} />

                <div className="editor-grid">
                  <input placeholder="Year (e.g. 2023 - 2027)"
                    value={item.year}
                    onChange={e => handleArrayChange("education", index, "year", e.target.value)} />

                  <input placeholder="CGPA / Percentage"
                    value={item.grade}
                    onChange={e => handleArrayChange("education", index, "grade", e.target.value)} />
                </div>

                {data.education.length > 1 && (
                  <button className="remove-item"
                    onClick={() => removeItem("education", index)}>
                    Remove
                  </button>
                )}
              </div>
            ))}

            <button className="add-item"
              onClick={() => addItem("education", educationTemplate)}>
              + Add Education
            </button>
          </div>

          <div className="editor-section">
            <h3>04. Technical Skills</h3>
            <textarea
              name="skills"
              placeholder="Python, Java, SQL, React, FastAPI, Git..."
              value={data.skills}
              onChange={handleChange}
              rows="3"
            />
            <p className="field-hint">Separate skills using commas.</p>
          </div>

          <div className="editor-section">
            <h3>05. Projects</h3>

            {data.projects.map((item, index) => (
              <div className="repeat-form" key={index}>
                <input placeholder="Project Name"
                  value={item.name}
                  onChange={e => handleArrayChange("projects", index, "name", e.target.value)} />

                <textarea placeholder="Describe your project and your contribution..."
                  value={item.description}
                  onChange={e => handleArrayChange("projects", index, "description", e.target.value)} />

                <input placeholder="Technologies Used"
                  value={item.technologies}
                  onChange={e => handleArrayChange("projects", index, "technologies", e.target.value)} />

                {data.projects.length > 1 && (
                  <button className="remove-item"
                    onClick={() => removeItem("projects", index)}>
                    Remove
                  </button>
                )}
              </div>
            ))}

            <button className="add-item"
              onClick={() => addItem("projects", projectTemplate)}>
              + Add Project
            </button>
          </div>

          <div className="editor-section">
            <h3>06. Work Experience</h3>

            {data.experience.map((item, index) => (
              <div className="repeat-form" key={index}>
                <input placeholder="Job Title"
                  value={item.role}
                  onChange={e => handleArrayChange("experience", index, "role", e.target.value)} />

                <input placeholder="Company Name"
                  value={item.company}
                  onChange={e => handleArrayChange("experience", index, "company", e.target.value)} />

                <input placeholder="Duration"
                  value={item.duration}
                  onChange={e => handleArrayChange("experience", index, "duration", e.target.value)} />

                <textarea placeholder="Describe your responsibilities and achievements..."
                  value={item.description}
                  onChange={e => handleArrayChange("experience", index, "description", e.target.value)} />

                {data.experience.length > 1 && (
                  <button className="remove-item"
                    onClick={() => removeItem("experience", index)}>
                    Remove
                  </button>
                )}
              </div>
            ))}

            <button className="add-item"
              onClick={() => addItem("experience", experienceTemplate)}>
              + Add Experience
            </button>
          </div>

          <div className="editor-section">
            <h3>07. Certifications</h3>
            <textarea
              name="certifications"
              placeholder="Enter your certifications and achievements..."
              value={data.certifications}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <button className="save-resume-btn final-save"
            onClick={saveResume}>
            Save My Resume
          </button>
        </section>

        {/* RIGHT: LIVE PREVIEW */}

        <section className="preview-panel">
          <div className="preview-heading">
            <h3>Live Preview</h3>
            <span>Updates automatically</span>
          </div>

          <div className="resume-paper">

            <div className="paper-header">
              <h1>{data.name || "Your Name"}</h1>

              <p>
                {[data.email, data.phone, data.location]
                  .filter(Boolean).join(" | ") || "Email | Phone | Location"}
              </p>

              <p>
                {[data.linkedin, data.github]
                  .filter(Boolean).join(" | ")}
              </p>
            </div>

            {data.summary && (
              <div className="paper-section">
                <h3>PROFESSIONAL SUMMARY</h3>
                <p>{data.summary}</p>
              </div>
            )}

            <div className="paper-section">
              <h3>EDUCATION</h3>
              {data.education.filter(item =>
                item.degree || item.college
              ).map((item, index) => (
                <div className="paper-entry" key={index}>
                  <strong>{item.degree}</strong>
                  <p>{item.college}</p>
                  <p>{[item.year, item.grade].filter(Boolean).join(" | ")}</p>
                </div>
              ))}
            </div>

            {data.skills && (
              <div className="paper-section">
                <h3>TECHNICAL SKILLS</h3>
                <p>{data.skills}</p>
              </div>
            )}

            {data.projects.some(item => item.name || item.description) && (
              <div className="paper-section">
                <h3>PROJECTS</h3>
                {data.projects.filter(item => item.name || item.description).map((item, index) => (
                  <div className="paper-entry" key={index}>
                    <strong>{item.name}</strong>
                    <p>{item.description}</p>
                    {item.technologies && <p><strong>Technologies:</strong> {item.technologies}</p>}
                  </div>
                ))}
              </div>
            )}

            {data.experience.some(item => item.role || item.company) && (
              <div className="paper-section">
                <h3>WORK EXPERIENCE</h3>
                {data.experience.filter(item => item.role || item.company).map((item, index) => (
                  <div className="paper-entry" key={index}>
                    <strong>{item.role}</strong>
                    <p>{item.company} {item.duration && `| ${item.duration}`}</p>
                    <p>{item.description}</p>
                  </div>
                ))}
              </div>
            )}

            {data.certifications && (
              <div className="paper-section">
                <h3>CERTIFICATIONS & ACHIEVEMENTS</h3>
                <p>{data.certifications}</p>
              </div>
            )}

          </div>
        </section>

      </div>
    </div>
  );
}

export default ResumeBuilder;
