# Careerly – AI-Powered Career Platform 🚀

Careerly is an AI-powered career platform designed to help students and job seekers discover relevant job opportunities, improve their resumes, and prepare for their careers.

It combines job discovery, AI-based job matching, resume assistance, and application tracking in one platform.


## 📖 How to Use Careerly

Follow these simple steps to use the platform.

### 1. Create an Account
- Open Careerly.
- Click on **Register**.
- Enter your name, email, and password.
- Create your account.
- Log in using your credentials.

### 2. Explore the Dashboard
After logging in, you will reach the dashboard.

Explore the available sections using the navigation menu.

### 3. Use AI Job Matcher
- Open the **AI Job Matcher** section.
- Add your profile details and skills as required.
- Start the job matching process.
- Careerly will search for relevant job opportunities.
- View the shortlisted jobs and their match information.
- Click the application link to visit the job posting.

### 4. Upload and Analyse Your Resume
- Go to the **Resume & Preparation** section.
- Upload your resume in PDF format.
- Start the resume analysis.
- Review the AI-generated suggestions.
- Use the feedback to improve your resume.

### 5. Build Your Resume
- Open the Resume Builder.
- Enter your personal, educational, and professional details.
- Add your skills and other relevant information.
- Create your resume using the available functionality.

### 6. Manage Your Applications
- Open **My Applications**.
- Add jobs you have applied for.
- Track your application progress.
- Update application details or status.
- Search and filter your applications whenever needed.

### 7. Use AI Assistance
- Open the AI Assistance section.
- Ask career-related questions.
- Get help with job searching, resumes, and career preparation.

### 8. Manage Your Account
- Open Settings to manage your account preferences.
- Use the logout option when you want to end your session.

---

## 💡 Tips for Better Results

- Keep your profile information updated.
- Add relevant skills before using AI Job Matcher.
- Upload a clear and updated PDF resume.
- Review AI suggestions before making changes.
- Always verify job details on the original application website.

**Note:** AI-generated job matches and resume suggestions are intended to assist users. Always verify information before applying.



## ✨ Features

### 🔐 Authentication
- User registration and login.
- Secure password hashing using Argon2.
- JWT-based authentication.
- Forgot password and password reset functionality.

### 🤖 AI Job Matcher
- Discover remote job and internship opportunities.
- Find relevant opportunities for freshers and junior candidates.
- Match job listings with user profiles and skills.
- AI-assisted job matching using Groq.
- View shortlisted job opportunities and application links.

### 📄 Resume & Career Assistance
- Upload and analyse PDF resumes.
- AI-powered resume assistance.
- Resume builder functionality.
- Get career-related suggestions.

### 📌 Application Tracking
- Save job applications.
- Track application progress.
- Update and manage application statuses.
- Search and filter saved applications.

### ⚙️ Additional Features
- User settings.
- AI assistance.
- Responsive user interface.
- Password visibility controls.

## 🛠️ Tech Stack

**Frontend**
- React.js
- Vite
- JavaScript
- CSS

**Backend**
- Python
- FastAPI
- SQLAlchemy
- JWT Authentication
- Argon2 Password Hashing

**Database**
- Neon PostgreSQL

**AI Integration**
- Groq API

**Email Service**
- Resend API

**Development Tools**
- Git
- GitHub
- npm
- Python

## 📁 Project Structure

```text
Careerly/
│
├── backend/
│   ├── main.py
│   ├── auth.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── create_tables.py
│   └── requirements.txt
│
├── public/
│
├── src/
│   ├── component/
│   ├── context/
│   ├── pages/
│   ├── App.jsx
│   └── main.jsx
│
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .gitignore
└── README.md
```

## ⚙️ Local Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Himanshu-arc/Careerly.git
cd Careerly
```

### 2. Frontend Setup

```bash
npm install
npm run dev
```

### 3. Backend Setup

Open another terminal:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
uvicorn main:app --reload
```

### 4. Environment Variables

Create a `.env` file inside the `backend` folder and configure:

```env
DATABASE_URL=your_neon_database_url
JWT_SECRET_KEY=your_secret_key
GROQ_API_KEY=your_groq_api_key
RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=your_verified_sender_email
FRONTEND_URL=https://localhost:5173
```

Never upload your `.env` file or expose API keys publicly.

## 🎯 Project Objective

The objective of Careerly is to simplify the job-search process for students and freshers by combining AI-powered job matching, resume improvement, career assistance, and application management into a single platform.

## 🚀 Future Improvements

- More job-source integrations.
- Improved AI matching accuracy.
- Advanced resume scoring.
- Interview preparation tools.
- More career recommendations.


---

*Careerly – Discover opportunities. Build your career.*
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.




## 👨‍💻 Author

**Himanshu Kumar Kaushik**

