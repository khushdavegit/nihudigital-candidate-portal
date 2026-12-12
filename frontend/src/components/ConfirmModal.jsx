import React from "react";

export default function ConfirmModal({ isOpen, candidateName, onConfirm, onCancel, deleting }) {
    if (!isOpen) return null;

    return (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
            <div className="modal-card">
                <div className="modal-header">
                    <span className="modal-icon" aria-hidden="true">!</span>
                    <div>
                        <h3 id="confirm-title">Delete Candidate Record</h3>
                        <p>
                            Are you sure you want to remove <strong>{candidateName}</strong> from the
                            portal? This action cannot be undone.
                        </p>
                    </div>
                </div>
                <div className="modal-actions">
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={onCancel}
                        disabled={deleting}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        className="btn btn-danger"
                        onClick={onConfirm}
                        disabled={deleting}
                    >
                        {deleting ? "Deleting..." : "Yes, Delete"}
                    </button>
                </div>
            </div>
        </div>
    );
}
