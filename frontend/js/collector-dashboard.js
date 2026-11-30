
const API_URL = "http://127.0.0.1:8000/api";

const token = localStorage.getItem("access_token");

const pickupContainer = document.getElementById("pickupContainer");
const pageMessage = document.getElementById("pageMessage");

let allPickups = [];

function showMessage(text, type = "danger") {
    pageMessage.textContent = "";

    const alert = document.createElement("div");
    alert.className = `alert alert-${type}`;
    alert.textContent = text;

    pageMessage.appendChild(alert);
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Load assigned pickup requests
async function loadPickups() {

    if (!token) {
        showMessage("Please login first.");
        return;
    }

    pickupContainer.innerHTML =
        '<p class="text-secondary">Loading pickup requests...</p>';

    try {
        const response = await fetch(
            `${API_URL}/pickup/requests/`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Accept": "application/json"
                }
            }
        );

        const data = await response.json();

        if (response.status === 401) {
            showMessage("Login session expired. Please login again.");
            return;
        }

        if (!response.ok) {
            throw new Error(JSON.stringify(data));
        }

        allPickups = Array.isArray(data)
            ? data
            : data.results || [];

        updateSummary();
        displayPickups();

    } catch (error) {
        console.error("Pickup loading error:", error);

        pickupContainer.innerHTML = "";
        showMessage("Could not load pickups: " + error.message);
    }
}

// Update dashboard summary
function updateSummary() {

    document.getElementById("totalPickups").textContent =
        allPickups.length;

    document.getElementById("pendingPickups").textContent =
        allPickups.filter(p => p.status === "PENDING").length;

    document.getElementById("collectedPickups").textContent =
        allPickups.filter(p => p.status === "COLLECTED").length;

    document.getElementById("completedPickups").textContent =
        allPickups.filter(p => p.status === "COMPLETED").length;
}

// Get next available status action
function getNextStatus(status) {

    const transitions = {
        PENDING: {
            next: "ACCEPTED",
            label: "Accept Pickup"
        },

        ACCEPTED: {
            next: "COLLECTED",
            label: "Mark as Collected"
        },

        COLLECTED: {
            next: "COMPLETED",
            label: "Complete Pickup"
        }
    };

    return transitions[status] || null;
}

// Display pickup cards
function displayPickups() {

    pickupContainer.innerHTML = "";

    if (allPickups.length === 0) {
        pickupContainer.innerHTML = `
            <div class="alert alert-info">
                No pickup requests assigned to you yet.
            </div>
        `;
        return;
    }

    allPickups.forEach(pickup => {

        const action = getNextStatus(pickup.status);

        const card = document.createElement("div");
        card.className = "pickup-card";

        const scheduledDate = pickup.scheduled_at
            ? new Date(pickup.scheduled_at).toLocaleString()
            : "Not scheduled";

        card.innerHTML = `
            <div class="d-flex justify-content-between flex-wrap gap-2 mb-3">
                <h5>${escapeHTML(
                    pickup.listing_title || "Waste Pickup"
                )}</h5>

                <span class="status-badge">
                    ${escapeHTML(pickup.status)}
                </span>
            </div>

            <p>
                <strong>Pickup ID:</strong>
                ${escapeHTML(pickup.id)}
            </p>

            <p>
                <strong>Customer:</strong>
                ${escapeHTML(pickup.seller_name || "N/A")}
            </p>

            <p>
                <strong>Pickup Address:</strong>
                ${escapeHTML(pickup.pickup_address || "N/A")}
            </p>

            <p>
                <strong>Scheduled:</strong>
                ${escapeHTML(scheduledDate)}
            </p>

            ${
                action
                ? `
                    <button
                        class="btn update-btn btn-sm"
                        data-id="${escapeHTML(pickup.id)}"
                        data-status="${action.next}">
                        ${action.label}
                    </button>
                `
                : `
                    <span class="text-success fw-bold">
                        Pickup Closed
                    </span>
                `
            }
        `;

        const button = card.querySelector("button");

        if (button) {
            button.addEventListener("click", () => {
                updatePickupStatus(
                    pickup.id,
                    action.next,
                    button
                );
            });
        }

        pickupContainer.appendChild(card);
    });
}

// Update pickup status
async function updatePickupStatus(id, newStatus, button) {

    const confirmed = confirm(
        `Are you sure you want to change status to ${newStatus}?`
    );

    if (!confirmed) return;

    try {
        button.disabled = true;
        button.textContent = "Updating...";

        const response = await fetch(
            `${API_URL}/pickup/requests/${id}/status/`,
            {
                method: "PATCH",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({
                    status: newStatus
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || JSON.stringify(data)
            );
        }

        showMessage(
            `Pickup status updated to ${newStatus}. Points earned: ${data.points_earned || 0}`,
            "success"
        );

        await loadPickups();

    } catch (error) {
        showMessage("Status update failed: " + error.message);
        button.disabled = false;
        button.textContent = "Try Again";
    }
}

// Initial load
loadPickups();
