import React, { useState, useEffect, useRef } from "react";
import Navbar from "./components/Navbar";
import CandidateForm from "./components/CandidateForm";
import CandidateList from "./components/CandidateList";
import ConfirmModal from "./components/ConfirmModal";
import { candidateApi } from "./services/api";

export default function App() {
    const [activeTab, setActiveTab] = useState("register");
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingCandidate, setEditingCandidate] = useState(null);
    const [candidateToDelete, setCandidateToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [notification, setNotification] = useState(null);
    const timerRef = useRef(null);

    const showNotification = (type, message) => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
        setNotification({ type, message });
        timerRef.current = setTimeout(() => {
            setNotification(null);
        }, 5500);
    };

    const dismissNotification = () => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }
        setNotification(null);
    };

    const fetchCandidates = async () => {
        try {
            setLoading(true);
            const res = await candidateApi.getAll();
            setCandidates(res.data || []);
        } catch (err) {
            showNotification("error", err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCandidates();
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    const handleFormSubmit = async (formData, editId) => {
        try {
            if (editId) {
                const res = await candidateApi.update(editId, formData);
                showNotification("success", res.message);
                setEditingCandidate(null);
            } else {
                const res = await candidateApi.create(formData);
                showNotification("success", res.message);
            }
            await fetchCandidates();
            setActiveTab("list");
            window.scrollTo({ top: 0, behavior: "smooth" });
            return { ok: true };
        } catch (err) {
            showNotification("error", err.message);
            return { ok: false, fieldErrors: err.fieldErrors || null };
        }
    };

    const handleEditClick = (candidate) => {
        setEditingCandidate(candidate);
        setActiveTab("register");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleConfirmDelete = async () => {
        if (!candidateToDelete) return;
        setDeleting(true);
        try {
            const res = await candidateApi.remove(candidateToDelete.id);
            setCandidates((prev) => prev.filter((c) => c.id !== candidateToDelete.id));
            if (editingCandidate?.id === candidateToDelete.id) {
                setEditingCandidate(null);
            }
            showNotification("success", res.message);
            setCandidateToDelete(null);
        } catch (err) {
            showNotification("error", err.message);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="app-wrapper">
            <Navbar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                count={candidates.length}
                isEditing={Boolean(editingCandidate)}
                onCancelEdit={() => setEditingCandidate(null)}
            />

            <main className="container">
                {notification && (
                    <div
                        className={`alert ${notification.type === "success" ? "alert-success" : "alert-error"}`}
                        role="status"
                    >
                        <span>{notification.message}</span>
                        <button
                            type="button"
                            aria-label="Dismiss notification"
                            onClick={dismissNotification}
                        >
                            &times;
                        </button>
                    </div>
                )}

                {activeTab === "register" ? (
                    <CandidateForm
                        onSubmit={handleFormSubmit}
                        editingCandidate={editingCandidate}
                        onCancelEdit={() => {
                            setEditingCandidate(null);
                            setActiveTab("list");
                        }}
                    />
                ) : (
                    <CandidateList
                        candidates={candidates}
                        loading={loading}
                        onEdit={handleEditClick}
                        onDelete={(candidate) => setCandidateToDelete(candidate)}
                        onAddNew={() => {
                            setEditingCandidate(null);
                            setActiveTab("register");
                        }}
                    />
                )}
            </main>

            <ConfirmModal
                isOpen={Boolean(candidateToDelete)}
                candidateName={candidateToDelete?.full_name || ""}
                onConfirm={handleConfirmDelete}
                onCancel={() => setCandidateToDelete(null)}
                deleting={deleting}
            />
        </div>
    );
}
