
const API_URL = "http://127.0.0.1:8000/api";

const pickupTable = document.getElementById("pickupTable");
const pageMessage = document.getElementById("pageMessage");

let pickupRequests = [];
let collectors = [];

// Get access token
function getToken() {
    return localStorage.getItem("access_token");
}

// Show message
function showMessage(message, type = "success") {
    pageMessage.innerHTML = `
        <div class="alert alert-${type}">
            ${message}
        </div>
    `;
}

// Load all data
async function loadPickupRequests() {
    const token = getToken();

    try {
        pickupTable.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">
                    Loading...
                </td>
            </tr>
        `;

        const [pickupResponse, userResponse] = await Promise.all([

            fetch(`${API_URL}/pickup/requests/`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }),

            fetch(`${API_URL}/accounts/admin/users/`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            })

        ]);

        if (!pickupResponse.ok || !userResponse.ok) {
            throw new Error(
                "Unable to load data. Check Admin permission and token."
            );
        }

        const pickupData = await pickupResponse.json();
        const userData = await userResponse.json();

        pickupRequests = Array.isArray(pickupData)
            ? pickupData
            : pickupData.results || [];

        const users = Array.isArray(userData)
            ? userData
            : userData.results || [];

        collectors = users.filter(user => user.role === "COLLECTOR");

        displaySummary();
        displayPickupRequests();

    } catch (error) {
        pickupTable.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-danger">
                    ${error.message}
                </td>
            </tr>
        `;
    }
}

// Summary cards
function displaySummary() {

    document.getElementById("totalRequests").textContent =
        pickupRequests.length;

    document.getElementById("pendingRequests").textContent =
        pickupRequests.filter(p => p.status === "PENDING").length;

    document.getElementById("assignedRequests").textContent =
        pickupRequests.filter(p => p.collector !== null).length;

    document.getElementById("completedRequests").textContent =
        pickupRequests.filter(p => p.status === "COMPLETED").length;
}

// Display pickup requests
function displayPickupRequests() {

    if (pickupRequests.length === 0) {
        pickupTable.innerHTML = `
            <tr>
                <td colspan="8" class="text-center">
                    No pickup requests found.
                </td>
            </tr>
        `;
        return;
    }

    pickupTable.innerHTML = pickupRequests.map(pickup => {

        const collectorOptions = collectors.map(collector => `
            <option value="${collector.id}">
                ${escapeHTML(collector.full_name)}
            </option>
        `).join("");

        const selectedCollector = pickup.collector
            ? String(pickup.collector)
            : "";

        return `
            <tr>
                <td>${pickup.id}</td>

                <td>${escapeHTML(pickup.listing_title || "N/A")}</td>

                <td>${escapeHTML(pickup.seller_name || "N/A")}</td>

                <td>${escapeHTML(pickup.pickup_address || "N/A")}</td>

                <td>
                    ${pickup.scheduled_at
                        ? new Date(pickup.scheduled_at).toLocaleString()
                        : "Not scheduled"}
                </td>

                <td>
                    <span class="badge ${getStatusClass(pickup.status)}">
                        ${escapeHTML(pickup.status)}
                    </span>
                </td>

                <td>
                    ${escapeHTML(pickup.collector_name || "Not Assigned")}
                </td>

                <td>
                    <div class="d-flex gap-2">

                        <select
                            class="form-select form-select-sm"
                            id="collector-${pickup.id}"
                        >
                            <option value="">Select Collector</option>
                            ${collectorOptions}
                        </select>

                        <button
                            class="btn btn-success btn-sm"
                            onclick="assignCollector(${pickup.id})"
                        >
                            Assign
                        </button>

                    </div>
                </td>
            </tr>
        `;

    }).join("");

    // Keep the currently assigned collector selected
    pickupRequests.forEach(pickup => {
        const select = document.getElementById(
            `collector-${pickup.id}`
        );

        if (select && pickup.collector) {
            select.value = String(pickup.collector);
        }
    });
}

// Status badge color
function getStatusClass(status) {

    const classes = {
        PENDING: "bg-warning text-dark",
        ACCEPTED: "bg-info text-dark",
        COLLECTED: "bg-primary",
        COMPLETED: "bg-success",
        CANCELLED: "bg-danger"
    };

    return classes[status] || "bg-secondary";
}

// Assign collector
async function assignCollector(pickupId) {

    const select = document.getElementById(
        `collector-${pickupId}`
    );

    const collectorId = select.value;

    if (!collectorId) {
        showMessage("Please select a collector first.", "warning");
        return;
    }

    const token = getToken();

    try {

        const response = await fetch(
            `${API_URL}/pickup/requests/${pickupId}/assign/`,
            {
                method: "PATCH",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({
                    collector: collectorId
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Collector assignment failed."
            );
        }

        showMessage(data.message || "Collector assigned successfully!");

        await loadPickupRequests();

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

// Escape HTML values before displaying API data
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Load data when page opens
document.addEventListener("DOMContentLoaded", loadPickupRequests);
