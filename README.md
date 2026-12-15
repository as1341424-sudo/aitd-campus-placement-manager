# 🎓 Campus Placement Management System
### Dr. Ambedkar Institute of Technology for Divyangjan (AITD), Kanpur
*Affiliated with Dr. A.P.J. Abdul Kalam Technical University (AKTU Code: 164), Uttar Pradesh*

---

## 🌟 Project Overview
A production-grade, full-stack **Campus Placement Management & Career Analytics Portal** built specifically for **Dr. Ambedkar Institute of Technology for Divyangjan, Kanpur**.

This platform automates the entire recruitment lifecycle across four primary user personas:
1. **Admin / TPO (Training & Placement Officer):** Complete drive management, eligibility policies, multi-department analytics, and student master directory.
2. **Students:** Comprehensive academic profiles, automated real-time eligibility evaluation, 1-click applications, application status tracker, and an **AI Resume & Career Fit Analyzer**.
3. **Corporate Recruiters / Companies:** Drive creation, eligibility cutoff parameters, candidate screening pipeline (Shortlist, Aptitude Test, Technical Interview, Offer).
4. **HOD / Faculty:** Department-level placement rate analytics, salary benchmarks, and batch trends.

---

## 🚀 Quick Start (1-Click Run)

### Option A: Double-Click Batch File (Windows)
Simply double-click:
```
run_dev.bat
```
This automatically boots:
* **Django REST Backend:** `http://localhost:8000`
* **Vite React Frontend:** `http://localhost:5173`

---

### Option B: Manual Terminal Execution

#### 1. Backend (Django)
```powershell
cd backend
.\venv\Scripts\activate
python manage.py runserver 8000
```

#### 2. Frontend (React 18 + Vite)
```powershell
cd frontend
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser.

---

## 🔑 Pre-seeded Demo Credentials (Ready to Test)

The system includes pre-seeded authentic datasets for AITD Kanpur departments (CSE, CSE AI&ML, IT, EC, Chemical, Biotechnology).

| Role | Name / Department | Email | Password |
| :--- | :--- | :--- | :--- |
| **Admin / TPO** | Dr. Rajesh Kumar (TPO Head) | `tpo@aitd.ac.in` | `admin@aitd123` |
| **Student** | Aarav Sharma (CSE Batch '26) | `aarav.sharma1@aitd.ac.in` | `student@123` |
| **Recruiter** | TCS Campus Hiring Lead | `hr@tataconsulta.com` | `company@123` |
| **HOD / Faculty** | Dr. R.K. Sharma (CSE HOD) | `hod.cse@aitd.ac.in` | `faculty@aitd123` |

> ⚡ **Tip:** The Login page also features a **Quick 1-Click Role Login** card for instant testing during project demonstrations or viva presentations!

---

## 🧠 Core Engineering Highlights

### 1. ⚙️ Automatic Multi-Constraint Eligibility Engine
Instead of manual student checks, the system computes eligibility in real-time on the fly:
$$\text{Eligible} \iff (\text{CGPA} \ge \text{min\_cgpa}) \land (\text{10th \%} \ge \text{min}) \land (\text{12th \%} \ge \text{min}) \land (\text{Backlogs} \le \text{max}) \land (\text{Branch} \in \text{Eligible})$$
If a student fails any criterion, the engine returns the exact reason (e.g. `CGPA 6.4 < required 7.0` or `Branch Chemical not in eligible list`).

### 2. 🤖 AI Resume Analyzer & Career Fit Diagnostic
* Scans candidate resume text against modern industry tech stacks (Docker, Kubernetes, AWS, REST API, Django, React, ML).
* Computes an **ATS Compliance Score (0–100)**.
* Recommends high-impact bullet point phrasing based on the Google X-Y-Z formula.
* Computes real-time **compatibility match percentages** with all active AITD placement drives.

### 3. 📊 Placement Analytics & Recharts Dashboards
* Department-wise placement rate bar charts.
* Application funnel distribution (Applied $\to$ Shortlisted $\to$ Test $\to$ Interview $\to$ Selected).
* Batch-wise performance tracking for department HODs.
* 1-Click student directory CSV export for reporting.

---

## 🗄️ Database Architecture

* `users` — Custom authentication model supporting `ADMIN`, `STUDENT`, `COMPANY`, `FACULTY`.
* `departments` — AITD Kanpur academic branches with seat counts & HOD references.
* `student_profiles` — Academic marks, CGPA, backlogs, skills, disability category, resume.
* `company_profiles` — Industry, HR contacts, verification badge, website.
* `placement_drives` — Role title, CTC (LPA), drive dates, cutoff thresholds, eligible branches.
* `applications` — Application lifecycle states, match scores, cover notes.
* `notifications` — Broadcast alerts, drive announcements, interview schedules.

---

## 🛠️ Technology Stack
* **Backend:** Python 3.11, Django 4.2 REST Framework, SimpleJWT, CORS Headers, SQLite.
* **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons, Recharts, Zustand, TanStack Query, React Hot Toast.
* **Branding:** Official Dr. Ambedkar Institute of Technology for Divyangjan (AITD) Kanpur emblem & identity.
