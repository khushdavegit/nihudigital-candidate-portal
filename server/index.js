const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "candidates.json");

const DEFAULT_SEED = [
    {
        id: 1,
        full_name: "Aarav Sharma",
        email: "aarav.demo@example.com",
        mobile: "9876543210",
        dob: "2002-05-14",
        gender: "Male",
        current_address: "42 MG Road, Jaipur, Rajasthan",
        qualification: "B.Tech Computer Science",
        technical_skills: ["React.js", "JavaScript", "HTML", "CSS"],
        experience_level: "Fresher",
        github_url: "https://github.com/aarav-demo",
        portfolio_url: "https://aarav-demo.vercel.app",
        created_at: "2026-12-01T10:00:00.000Z",
        updated_at: "2026-12-01T10:00:00.000Z"
    },
    {
        id: 2,
        full_name: "Priya Verma",
        email: "priya.demo@example.com",
        mobile: "9123456789",
        dob: "2000-11-22",
        gender: "Female",
        current_address: "18 Baner Road, Pune, Maharashtra",
        qualification: "MCA",
        technical_skills: ["PHP", "MySQL", "React.js", "JavaScript", "HTML", "CSS"],
        experience_level: "Experienced",
        github_url: "https://github.com/priya-demo",
        portfolio_url: null,
        created_at: "2026-12-02T11:30:00.000Z",
        updated_at: "2026-12-02T11:30:00.000Z"
    }
];

app.use(cors());
app.use(express.json());

function ensureDataFile() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
        fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_SEED, null, 2), "utf8");
    }
}

function readCandidates() {
    ensureDataFile();
    const raw = fs.readFileSync(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : [];
}

function writeCandidates(candidates) {
    ensureDataFile();
    fs.writeFileSync(DATA_FILE, JSON.stringify(candidates, null, 2), "utf8");
}

function isValidHttpUrl(value) {
    try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
        return false;
    }
}

function normalizeSkills(skills) {
    if (Array.isArray(skills)) {
        return skills.map((s) => String(s).trim()).filter(Boolean);
    }
    if (typeof skills === "string") {
        return skills.split(",").map((s) => s.trim()).filter(Boolean);
    }
    return [];
}

function validateCandidate(body) {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const mobileRegex = /^\d{10}$/;

    const fullName = String(body.full_name || "").trim();
    if (!fullName) {
        errors.full_name = "Full Name is required.";
    }

    const email = String(body.email || "").trim();
    if (!email || !emailRegex.test(email)) {
        errors.email = "Valid Email Address is required.";
    }

    const mobile = String(body.mobile || "").trim();
    if (!mobile || !mobileRegex.test(mobile)) {
        errors.mobile = "Valid 10-digit Mobile Number is required.";
    }

    const dob = String(body.dob || "").trim();
    if (!dob) {
        errors.dob = "Date of Birth is required.";
    } else {
        const parsedDob = new Date(`${dob}T00:00:00`);
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        if (Number.isNaN(parsedDob.getTime()) || parsedDob > today) {
            errors.dob = "Please enter a valid Date of Birth.";
        }
    }

    if (!["Male", "Female", "Other"].includes(body.gender)) {
        errors.gender = "Gender must be Male, Female, or Other.";
    }

    if (!String(body.current_address || "").trim()) {
        errors.current_address = "Current Address is required.";
    }

    if (!String(body.qualification || "").trim()) {
        errors.qualification = "Qualification is required.";
    }

    const skills = normalizeSkills(body.technical_skills);
    if (skills.length === 0) {
        errors.technical_skills = "At least one Technical Skill must be selected.";
    }

    if (!["Fresher", "Experienced"].includes(body.experience_level)) {
        errors.experience_level = "Experience Level must be Fresher or Experienced.";
    }

    const githubUrl = String(body.github_url || "").trim();
    if (!githubUrl || !isValidHttpUrl(githubUrl)) {
        errors.github_url = "Valid GitHub Profile URL (http:// or https://) is required.";
    }

    const portfolioUrl = String(body.portfolio_url || "").trim();
    if (portfolioUrl && !isValidHttpUrl(portfolioUrl)) {
        errors.portfolio_url = "Portfolio URL must be a valid URL (http:// or https://).";
    }

    return errors;
}

app.get("/api/health", (_req, res) => {
    res.json({ status: "success", message: "NihuDigital API server is running." });
});

app.get("/api/candidates", (req, res) => {
    const candidates = readCandidates();
    if (req.query.id) {
        const id = Number(req.query.id);
        const found = candidates.find((c) => c.id === id);
        if (!found) {
            return res.status(404).json({ status: "error", message: "Candidate not found." });
        }
        return res.json({ status: "success", message: "Candidate retrieved.", data: found });
    }
    const sorted = [...candidates].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime() || b.id - a.id
    );
    return res.json({ status: "success", message: "Candidates retrieved.", data: sorted });
});

app.get("/api/candidates/:id", (req, res) => {
    const id = Number(req.params.id);
    const candidates = readCandidates();
    const found = candidates.find((c) => c.id === id);
    if (!found) {
        return res.status(404).json({ status: "error", message: "Candidate not found." });
    }
    return res.json({ status: "success", message: "Candidate retrieved.", data: found });
});

app.post("/api/candidates", (req, res) => {
    const body = req.body || {};
    const errors = validateCandidate(body);
    if (Object.keys(errors).length > 0) {
        return res.status(422).json({
            status: "error",
            message: Object.values(errors).join(" "),
            errors
        });
    }

    const candidates = readCandidates();
    const normalizedEmail = String(body.email).trim().toLowerCase();
    if (candidates.some((c) => c.email.toLowerCase() === normalizedEmail)) {
        return res.status(409).json({
            status: "error",
            message: "A candidate with this email address is already registered."
        });
    }

    const nextId = candidates.reduce((max, c) => Math.max(max, Number(c.id) || 0), 0) + 1;
    const now = new Date().toISOString();
    const portfolioUrl = String(body.portfolio_url || "").trim();

    const newCandidate = {
        id: nextId,
        full_name: String(body.full_name).trim(),
        email: normalizedEmail,
        mobile: String(body.mobile).trim(),
        dob: String(body.dob).trim(),
        gender: body.gender,
        current_address: String(body.current_address).trim(),
        qualification: String(body.qualification).trim(),
        technical_skills: normalizeSkills(body.technical_skills),
        experience_level: body.experience_level,
        github_url: String(body.github_url).trim(),
        portfolio_url: portfolioUrl ? portfolioUrl : null,
        created_at: now,
        updated_at: now
    };

    candidates.push(newCandidate);
    writeCandidates(candidates);

    return res.status(201).json({
        status: "success",
        message: "Candidate registered successfully!",
        data: newCandidate
    });
});

function handleUpdate(req, res) {
    const id = Number(req.params.id || req.query.id || req.body?.id);
    if (!id || Number.isNaN(id)) {
        return res.status(400).json({ status: "error", message: "Valid candidate ID is required." });
    }

    const candidates = readCandidates();
    const index = candidates.findIndex((c) => c.id === id);
    if (index === -1) {
        return res.status(404).json({ status: "error", message: "Candidate not found." });
    }

    const body = req.body || {};
    const errors = validateCandidate(body);
    if (Object.keys(errors).length > 0) {
        return res.status(422).json({
            status: "error",
            message: Object.values(errors).join(" "),
            errors
        });
    }

    const normalizedEmail = String(body.email).trim().toLowerCase();
    if (candidates.some((c) => c.id !== id && c.email.toLowerCase() === normalizedEmail)) {
        return res.status(409).json({
            status: "error",
            message: "Another candidate with this email address is already registered."
        });
    }

    const portfolioUrl = String(body.portfolio_url || "").trim();
    const updatedCandidate = {
        ...candidates[index],
        full_name: String(body.full_name).trim(),
        email: normalizedEmail,
        mobile: String(body.mobile).trim(),
        dob: String(body.dob).trim(),
        gender: body.gender,
        current_address: String(body.current_address).trim(),
        qualification: String(body.qualification).trim(),
        technical_skills: normalizeSkills(body.technical_skills),
        experience_level: body.experience_level,
        github_url: String(body.github_url).trim(),
        portfolio_url: portfolioUrl ? portfolioUrl : null,
        updated_at: new Date().toISOString()
    };

    candidates[index] = updatedCandidate;
    writeCandidates(candidates);

    return res.json({
        status: "success",
        message: "Candidate record updated successfully!",
        data: updatedCandidate
    });
}

function handleDelete(req, res) {
    const id = Number(req.params.id || req.query.id || req.body?.id);
    if (!id || Number.isNaN(id)) {
        return res.status(400).json({ status: "error", message: "Valid candidate ID is required." });
    }

    const candidates = readCandidates();
    const index = candidates.findIndex((c) => c.id === id);
    if (index === -1) {
        return res.status(404).json({ status: "error", message: "Candidate not found." });
    }

    const [deleted] = candidates.splice(index, 1);
    writeCandidates(candidates);

    return res.json({
        status: "success",
        message: `${deleted.full_name}'s record was deleted successfully!`
    });
}

app.put("/api/candidates/:id", handleUpdate);
app.put("/api/candidates", handleUpdate);
app.delete("/api/candidates/:id", handleDelete);
app.delete("/api/candidates", handleDelete);

ensureDataFile();

app.listen(PORT, () => {
    console.log(`NihuDigital Express API listening on http://localhost:${PORT}`);
});
