const API_BASE_URL = import.meta.env.VITE_API_URL || "/api/candidates";

function buildItemUrl(id) {
    if (API_BASE_URL.endsWith(".php")) {
        return `${API_BASE_URL}?id=${encodeURIComponent(id)}`;
    }
    return `${API_BASE_URL}/${encodeURIComponent(id)}`;
}

async function handleResponse(response) {
    let data = null;
    try {
        data = await response.json();
    } catch {
        throw new Error("Server returned an invalid response.");
    }
    if (!response.ok || data.status === "error") {
        const error = new Error(data.message || "An unexpected API error occurred.");
        error.fieldErrors = data.errors || null;
        throw error;
    }
    return data;
}

export const candidateApi = {
    getAll: async () => {
        const res = await fetch(API_BASE_URL);
        return handleResponse(res);
    },

    create: async (candidateData) => {
        const res = await fetch(API_BASE_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(candidateData)
        });
        return handleResponse(res);
    },

    update: async (id, candidateData) => {
        const res = await fetch(buildItemUrl(id), {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(candidateData)
        });
        return handleResponse(res);
    },

    remove: async (id) => {
        const res = await fetch(buildItemUrl(id), {
            method: "DELETE"
        });
        return handleResponse(res);
    }
};
