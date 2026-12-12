import React from "react";

export default function Navbar({ activeTab, setActiveTab, count, isEditing, onCancelEdit }) {
    return (
        <header className="navbar">
            <div className="navbar-inner">
                <div className="navbar-brand">
                    <span className="brand-badge" aria-hidden="true">ND</span>
                    <div>
                        <h1>NihuDigital Solutions</h1>
                        <p>Candidate Registration &amp; Management Portal</p>
                    </div>
                </div>

                <nav className="navbar-links" aria-label="Primary Navigation">
                    <button
                        type="button"
                        className={`nav-btn ${activeTab === "register" ? "active" : ""}`}
                        onClick={() => setActiveTab("register")}
                    >
                        {isEditing ? "Edit Candidate" : "+ Register Candidate"}
                    </button>
                    <button
                        type="button"
                        className={`nav-btn ${activeTab === "list" ? "active" : ""}`}
                        onClick={() => {
                            if (isEditing) onCancelEdit();
                            setActiveTab("list");
                        }}
                    >
                        Registered Candidates
                        <span className="count-pill">{count}</span>
                    </button>
                </nav>
            </div>
        </header>
    );
}
