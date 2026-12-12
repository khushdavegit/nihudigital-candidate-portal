import React, { useState } from "react";

const SKILL_FILTERS = ["All", "PHP", "React.js", "JavaScript", "MySQL", "HTML", "CSS"];

export default function CandidateList({ candidates, loading, onEdit, onDelete, onAddNew }) {
    const [searchTerm, setSearchTerm] = useState("");
    const [skillFilter, setSkillFilter] = useState("All");

    const normalizedQuery = searchTerm.trim().toLowerCase();

    const filtered = candidates.filter((candidate) => {
        const skills = Array.isArray(candidate.technical_skills) ? candidate.technical_skills : [];
        const matchesSkill = skillFilter === "All" || skills.includes(skillFilter);
        if (!matchesSkill) return false;

        if (!normalizedQuery) return true;
        return (
            candidate.full_name.toLowerCase().includes(normalizedQuery) ||
            candidate.email.toLowerCase().includes(normalizedQuery) ||
            candidate.qualification.toLowerCase().includes(normalizedQuery) ||
            skills.some((skill) => skill.toLowerCase().includes(normalizedQuery))
        );
    });

    if (loading) {
        return (
            <section className="card empty-state">
                <p>Loading registered candidates...</p>
            </section>
        );
    }

    return (
        <section className="card">
            <div className="list-header">
                <div>
                    <h2>Registered Candidates ({filtered.length})</h2>
                    <p>Search, review, update, or remove submitted candidate profiles.</p>
                </div>
                <div className="list-controls">
                    <input
                        type="search"
                        className="search-input"
                        placeholder="Search by name, email, or skill..."
                        aria-label="Search candidates by name, email, or skill"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <select
                        className="filter-select"
                        aria-label="Filter by skill"
                        value={skillFilter}
                        onChange={(e) => setSkillFilter(e.target.value)}
                    >
                        {SKILL_FILTERS.map((skill) => (
                            <option key={skill} value={skill}>
                                {skill === "All" ? "All Skills" : `Skill: ${skill}`}
                            </option>
                        ))}
                    </select>
                    <button type="button" className="btn btn-primary" onClick={onAddNew}>
                        + Add Candidate
                    </button>
                </div>
            </div>

            {filtered.length === 0 ? (
                <div className="empty-state">
                    <p>No matching candidate records found.</p>
                    {(searchTerm || skillFilter !== "All") && (
                        <button
                            type="button"
                            className="btn btn-secondary reset-btn"
                            onClick={() => {
                                setSearchTerm("");
                                setSkillFilter("All");
                            }}
                        >
                            Clear Search &amp; Filters
                        </button>
                    )}
                </div>
            ) : (
                <>
                    {/* Desktop & Tablet Table View */}
                    <div className="table-responsive desktop-only">
                        <table className="candidates-table">
                            <thead>
                                <tr>
                                    <th>Candidate</th>
                                    <th>Contact &amp; Address</th>
                                    <th>Qualification &amp; Exp</th>
                                    <th>Technical Skills</th>
                                    <th>Links</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((candidate) => (
                                    <tr key={candidate.id}>
                                        <td>
                                            <div className="candidate-name">{candidate.full_name}</div>
                                            <div className="sub-text">
                                                {candidate.gender} &bull; DOB: {candidate.dob}
                                            </div>
                                        </td>
                                        <td>
                                            <div>{candidate.email}</div>
                                            <div className="sub-text">{candidate.mobile}</div>
                                            <div className="sub-text address-cell">{candidate.current_address}</div>
                                        </td>
                                        <td>
                                            <div className="qual-text">{candidate.qualification}</div>
                                            <span
                                                className={`badge ${
                                                    candidate.experience_level === "Experienced"
                                                        ? "badge-exp"
                                                        : "badge-fresh"
                                                }`}
                                            >
                                                {candidate.experience_level}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="table-skills">
                                                {(candidate.technical_skills || []).map((skill) => (
                                                    <span key={skill} className="mini-tag">
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="link-stack">
                                                <a
                                                    href={candidate.github_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    GitHub ↗
                                                </a>
                                                {candidate.portfolio_url && (
                                                    <a
                                                        href={candidate.portfolio_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        Portfolio ↗
                                                    </a>
                                                )}
                                            </div>
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <button
                                                    type="button"
                                                    className="btn-icon edit"
                                                    onClick={() => onEdit(candidate)}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn-icon delete"
                                                    onClick={() => onDelete(candidate)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile Card View */}
                    <div className="mobile-cards mobile-only">
                        {filtered.map((candidate) => (
                            <article key={candidate.id} className="candidate-mobile-card">
                                <div className="mobile-card-top">
                                    <div>
                                        <div className="candidate-name">{candidate.full_name}</div>
                                        <div className="sub-text">
                                            {candidate.gender} &bull; DOB: {candidate.dob}
                                        </div>
                                    </div>
                                    <span
                                        className={`badge ${
                                            candidate.experience_level === "Experienced"
                                                ? "badge-exp"
                                                : "badge-fresh"
                                        }`}
                                    >
                                        {candidate.experience_level}
                                    </span>
                                </div>

                                <div className="mobile-card-meta">
                                    <div><strong>Email:</strong> {candidate.email}</div>
                                    <div><strong>Mobile:</strong> {candidate.mobile}</div>
                                    <div><strong>Qualification:</strong> {candidate.qualification}</div>
                                    <div><strong>Address:</strong> {candidate.current_address}</div>
                                </div>

                                <div className="table-skills">
                                    {(candidate.technical_skills || []).map((skill) => (
                                        <span key={skill} className="mini-tag">
                                            {skill}
                                        </span>
                                    ))}
                                </div>

                                <div className="mobile-card-footer">
                                    <div className="link-row">
                                        <a
                                            href={candidate.github_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            GitHub ↗
                                        </a>
                                        {candidate.portfolio_url && (
                                            <a
                                                href={candidate.portfolio_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                Portfolio ↗
                                            </a>
                                        )}
                                    </div>
                                    <div className="action-buttons">
                                        <button
                                            type="button"
                                            className="btn-icon edit"
                                            onClick={() => onEdit(candidate)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-icon delete"
                                            onClick={() => onDelete(candidate)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}
