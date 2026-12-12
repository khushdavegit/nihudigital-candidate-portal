# NihuDigital Solutions – Candidate Registration & Management Portal

## Project Overview

A complete, responsive full-stack **Candidate Registration & Management Portal** built for **NihuDigital Solutions**. It provides an 11-field validated registration workflow, live candidate count tracking, search and skill-based filtering, clickable developer links, and full Create, Read, Update, and Delete (CRUD) operations.

The repository includes a **dual-backend architecture**:
1. **Production / Evaluation Backend (`php-backend/` + `database/`)**: PHP PDO REST API (`GET`, `POST`, `PUT`, `DELETE`) connected to a MySQL database (`nihudigital_db`).
2. **Instant Local Preview Backend (`server/`)**: Node.js + Express REST API backed by a local file-based JSON datastore (`server/data/candidates.json`), pre-seeded with 2 dummy candidate records so the portal runs immediately on a single localhost URL via Vite proxy without requiring XAMPP or MySQL.

---

## Tech Stack

- **Frontend**: React.js (Vite), Modern CSS (Responsive Desktop Table & Mobile Card Views)
- **Primary Evaluation Backend**: PHP 8+ (PDO REST API with Prepared Statements & CORS)
- **Database**: MySQL (`database/schema.sql`)
- **Instant Local Preview Backend**: Node.js, Express.js, Local JSON Datastore (`server/data/candidates.json`)

---

## Folder Structure

```text
Candidate Registration Form/
├── frontend/                   # React.js (Vite) responsive frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── CandidateForm.jsx
│   │   │   ├── CandidateList.jsx
│   │   │   ├── ConfirmModal.jsx
│   │   │   └── Navbar.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js          # Proxies /api -> http://localhost:5000
├── server/                     # Instant Node.js + Express REST API
│   ├── data/
│   │   └── candidates.json     # Pre-seeded with 2 dummy candidate records
│   ├── index.js
│   └── package.json
├── php-backend/                # PHP PDO REST API (XAMPP / MySQL submission files)
│   ├── config/
│   │   └── database.php
│   └── api/
│       └── candidates.php
├── database/
│   └── schema.sql              # MySQL database, table, and dummy seed data
├── .gitignore
├── package.json
├── start-dev.js                # Starts API server + Vite frontend concurrently
└── README.md
```

---

## Setup Instructions

### Option A: Instant Local Preview (Node.js + Vite, No XAMPP Needed)

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```
2. **Start both the Express API server and React Vite dev server concurrently:**
   ```bash
   npm run dev
   ```
3. **Open in browser:**
   - **Frontend Preview URL**: `http://localhost:5173`
   - **Local Express API URL**: `http://localhost:5000/api/candidates`
   - Vite automatically proxies `/api/*` requests to `http://localhost:5000`.

### Option B: PHP + MySQL Deployment (XAMPP / Apache)

1. Start **Apache** and **MySQL** in the XAMPP Control Panel.
2. Open **phpMyAdmin** (`http://localhost/phpmyadmin`) and import `database/schema.sql` (creates `nihudigital_db`, the `candidates` table, and 2 dummy demonstration records).
3. Copy `php-backend/` into your XAMPP `htdocs/` folder as `nihudigital-backend` (making the API available at `http://localhost/nihudigital-backend/api/candidates.php`).
4. Update `php-backend/config/database.php` if your MySQL credentials differ from `root` / `""`.
5. In `frontend/`, create a `.env` file with:
   ```env
   VITE_API_URL=http://localhost/nihudigital-backend/api/candidates.php
   ```
6. Start the React frontend:
   ```bash
   cd frontend
   npm run dev
   ```

---

## Features Included

- **11-Field Candidate Registration Form** with inline validation:
  - **Personal Information**: Full Name, Email Address, 10-digit Mobile Number, Date of Birth, Gender (`Male`, `Female`, `Other`), Current Address
  - **Professional Information**: Qualification, Technical Skills interactive multi-select chips (`PHP`, `React.js`, `JavaScript`, `MySQL`, `HTML`, `CSS`), Experience Level (`Fresher`, `Experienced`), GitHub Profile URL, Portfolio URL (optional)
- **Top Navigation Bar** with live candidate count badge and clean switching between *Register Candidate* and *Registered Candidates*.
- **Full CRUD Management**:
  - Create candidate records with dismissible green success banner
  - Search and filter candidates by name, email, qualification, or technical skill
  - Clickable GitHub and Portfolio links
  - Edit action pre-fills the form and updates records
  - Delete action opens an in-app confirmation modal before removing records
- **Responsive UI**: Desktop data table view and mobile card layout.
