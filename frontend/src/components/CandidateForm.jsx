import React, { useState, useEffect } from "react";

const AVAILABLE_SKILLS = ["PHP", "React.js", "JavaScript", "MySQL", "HTML", "CSS"];

const INITIAL_STATE = {
    full_name: "",
    email: "",
    mobile: "",
    dob: "",
    gender: "",
    current_address: "",
    qualification: "",
    technical_skills: [],
    experience_level: "Fresher",
    github_url: "",
    portfolio_url: ""
};

function isValidHttpUrl(value) {
    try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
        return false;
    }
}

export default function CandidateForm({ onSubmit, editingCandidate, onCancelEdit }) {
    const [formData, setFormData] = useState(INITIAL_STATE);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (editingCandidate) {
            setFormData({
                full_name: editingCandidate.full_name || "",
                email: editingCandidate.email || "",
                mobile: editingCandidate.mobile || "",
                dob: editingCandidate.dob || "",
                gender: editingCandidate.gender || "",
                current_address: editingCandidate.current_address || "",
                qualification: editingCandidate.qualification || "",
                technical_skills: Array.isArray(editingCandidate.technical_skills)
                    ? editingCandidate.technical_skills
                    : [],
                experience_level: editingCandidate.experience_level || "Fresher",
                github_url: editingCandidate.github_url || "",
                portfolio_url: editingCandidate.portfolio_url || ""
            });
            setErrors({});
        } else {
            setFormData(INITIAL_STATE);
            setErrors({});
        }
    }, [editingCandidate]);

    const validate = () => {
        const newErrors = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const mobileRegex = /^\d{10}$/;

        if (!formData.full_name.trim()) {
            newErrors.full_name = "Full Name is required.";
        }

        if (!formData.email.trim()) {
            newErrors.email = "Email Address is required.";
        } else if (!emailRegex.test(formData.email.trim())) {
            newErrors.email = "Enter a valid email address (e.g., name@domain.com).";
        }

        if (!formData.mobile.trim()) {
            newErrors.mobile = "Mobile Number is required.";
        } else if (!mobileRegex.test(formData.mobile.trim())) {
            newErrors.mobile = "Enter a valid 10-digit mobile number.";
        }

        if (!formData.dob) {
            newErrors.dob = "Date of Birth is required.";
        } else {
            const selectedDate = new Date(`${formData.dob}T00:00:00`);
            const today = new Date();
            today.setHours(23, 59, 59, 999);
            if (Number.isNaN(selectedDate.getTime()) || selectedDate > today) {
                newErrors.dob = "Date of Birth cannot be in the future.";
            }
        }

        if (!["Male", "Female", "Other"].includes(formData.gender)) {
            newErrors.gender = "Please select a gender.";
        }

        if (!formData.current_address.trim()) {
            newErrors.current_address = "Current Address is required.";
        }

        if (!formData.qualification.trim()) {
            newErrors.qualification = "Qualification is required.";
        }

        if (!Array.isArray(formData.technical_skills) || formData.technical_skills.length === 0) {
            newErrors.technical_skills = "Select at least one technical skill.";
        }

        if (!["Fresher", "Experienced"].includes(formData.experience_level)) {
            newErrors.experience_level = "Please select an experience level.";
        }

        if (!formData.github_url.trim()) {
            newErrors.github_url = "GitHub Profile URL is required.";
        } else if (!isValidHttpUrl(formData.github_url.trim())) {
            newErrors.github_url = "Enter a valid URL starting with http:// or https://";
        }

        if (formData.portfolio_url.trim() && !isValidHttpUrl(formData.portfolio_url.trim())) {
            newErrors.portfolio_url = "Enter a valid Portfolio URL starting with http:// or https://";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        const nextValue = name === "mobile" ? value.replace(/\D/g, "").slice(0, 10) : value;
        setFormData((prev) => ({ ...prev, [name]: nextValue }));
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: "" }));
        }
    };

    const handleSkillToggle = (skill) => {
        setFormData((prev) => {
            const exists = prev.technical_skills.includes(skill);
            const updated = exists
                ? prev.technical_skills.filter((s) => s !== skill)
                : [...prev.technical_skills, skill];
            return { ...prev, technical_skills: updated };
        });
        if (errors.technical_skills) {
            setErrors((prev) => ({ ...prev, technical_skills: "" }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setSubmitting(true);
        const result = await onSubmit(formData, editingCandidate?.id);
        setSubmitting(false);

        if (result?.fieldErrors) {
            setErrors((prev) => ({ ...prev, ...result.fieldErrors }));
        }

        if (result?.ok && !editingCandidate) {
            setFormData(INITIAL_STATE);
            setErrors({});
        }
    };

    return (
        <section className="card form-card">
            <div className="card-header">
                <div>
                    <h2>{editingCandidate ? "Update Candidate Record" : "Candidate Registration Form"}</h2>
                    <p>
                        {editingCandidate
                            ? `Editing details for ${editingCandidate.full_name}. Update the fields below and save.`
                            : "Complete all required personal and professional details to register a candidate."}
                    </p>
                </div>
                <span className="required-hint">* Required fields</span>
            </div>

            <form onSubmit={handleSubmit} noValidate>
                <h3 className="section-title">1. Personal Information</h3>
                <div className="form-grid">
                    <div className="form-group">
                        <label htmlFor="full_name">Full Name *</label>
                        <input
                            id="full_name"
                            type="text"
                            name="full_name"
                            className={errors.full_name ? "input-error" : ""}
                            placeholder="e.g., Rohan Sharma"
                            value={formData.full_name}
                            onChange={handleChange}
                        />
                        {errors.full_name && <span className="error-text">{errors.full_name}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="email">Email Address *</label>
                        <input
                            id="email"
                            type="email"
                            name="email"
                            className={errors.email ? "input-error" : ""}
                            placeholder="e.g., rohan.demo@example.com"
                            value={formData.email}
                            onChange={handleChange}
                        />
                        {errors.email && <span className="error-text">{errors.email}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="mobile">Mobile Number *</label>
                        <input
                            id="mobile"
                            type="tel"
                            inputMode="numeric"
                            name="mobile"
                            maxLength="10"
                            className={errors.mobile ? "input-error" : ""}
                            placeholder="10-digit mobile number"
                            value={formData.mobile}
                            onChange={handleChange}
                        />
                        {errors.mobile && <span className="error-text">{errors.mobile}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="dob">Date of Birth *</label>
                        <input
                            id="dob"
                            type="date"
                            name="dob"
                            max={new Date().toISOString().split("T")[0]}
                            className={errors.dob ? "input-error" : ""}
                            value={formData.dob}
                            onChange={handleChange}
                        />
                        {errors.dob && <span className="error-text">{errors.dob}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="gender">Gender *</label>
                        <select
                            id="gender"
                            name="gender"
                            className={errors.gender ? "input-error" : ""}
                            value={formData.gender}
                            onChange={handleChange}
                        >
                            <option value="">-- Select Gender --</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                        {errors.gender && <span className="error-text">{errors.gender}</span>}
                    </div>

                    <div className="form-group full-width">
                        <label htmlFor="current_address">Current Address *</label>
                        <textarea
                            id="current_address"
                            name="current_address"
                            rows="3"
                            className={errors.current_address ? "input-error" : ""}
                            placeholder="House/Street, Locality, City, State, PIN Code"
                            value={formData.current_address}
                            onChange={handleChange}
                        />
                        {errors.current_address && <span className="error-text">{errors.current_address}</span>}
                    </div>
                </div>

                <h3 className="section-title">2. Professional Information</h3>
                <div className="form-grid">
                    <div className="form-group">
                        <label htmlFor="qualification">Qualification *</label>
                        <input
                            id="qualification"
                            type="text"
                            name="qualification"
                            className={errors.qualification ? "input-error" : ""}
                            placeholder="e.g., MCA, B.Tech, BCA"
                            value={formData.qualification}
                            onChange={handleChange}
                        />
                        {errors.qualification && <span className="error-text">{errors.qualification}</span>}
                    </div>

                    <div className="form-group">
                        <span className="field-label">Experience Level *</span>
                        <div className="radio-group" role="radiogroup" aria-label="Experience Level">
                            {["Fresher", "Experienced"].map((level) => (
                                <label key={level} className="radio-label">
                                    <input
                                        type="radio"
                                        name="experience_level"
                                        value={level}
                                        checked={formData.experience_level === level}
                                        onChange={handleChange}
                                    />
                                    <span>{level}</span>
                                </label>
                            ))}
                        </div>
                        {errors.experience_level && <span className="error-text">{errors.experience_level}</span>}
                    </div>

                    <div className="form-group full-width">
                        <span className="field-label">Technical Skills *</span>
                        <div className="skills-grid" role="group" aria-label="Technical Skills">
                            {AVAILABLE_SKILLS.map((skill) => {
                                const selected = formData.technical_skills.includes(skill);
                                return (
                                    <label
                                        key={skill}
                                        className={`skill-chip ${selected ? "selected" : ""}`}
                                    >
                                        <input
                                            type="checkbox"
                                            className="sr-only"
                                            checked={selected}
                                            onChange={() => handleSkillToggle(skill)}
                                        />
                                        <span>{selected ? "✓" : "+"}</span>
                                        <span>{skill}</span>
                                    </label>
                                );
                            })}
                        </div>
                        {errors.technical_skills && <span className="error-text">{errors.technical_skills}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="github_url">GitHub Profile URL *</label>
                        <input
                            id="github_url"
                            type="url"
                            name="github_url"
                            className={errors.github_url ? "input-error" : ""}
                            placeholder="https://github.com/username"
                            value={formData.github_url}
                            onChange={handleChange}
                        />
                        {errors.github_url && <span className="error-text">{errors.github_url}</span>}
                    </div>

                    <div className="form-group">
                        <label htmlFor="portfolio_url">Portfolio URL (Optional)</label>
                        <input
                            id="portfolio_url"
                            type="url"
                            name="portfolio_url"
                            className={errors.portfolio_url ? "input-error" : ""}
                            placeholder="https://yourportfolio.com"
                            value={formData.portfolio_url}
                            onChange={handleChange}
                        />
                        {errors.portfolio_url && <span className="error-text">{errors.portfolio_url}</span>}
                    </div>
                </div>

                <div className="form-actions">
                    {editingCandidate && (
                        <button type="button" className="btn btn-secondary" onClick={onCancelEdit}>
                            Cancel Edit
                        </button>
                    )}
                    <button type="submit" className="btn btn-primary" disabled={submitting}>
                        {submitting
                            ? "Saving..."
                            : editingCandidate
                                ? "Update Candidate"
                                : "Submit Registration"}
                    </button>
                </div>
            </form>
        </section>
    );
}
