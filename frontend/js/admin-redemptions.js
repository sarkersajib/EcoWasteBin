
// Load all reward redemption requests
async function loadAdminRedemptions() {
    const table = document.getElementById("redemptionsTable");
    const message = document.getElementById("redemptionMessage");

    if (!table) return;

    table.innerHTML = `
        <tr>
            <td colspan="8" class="text-center">Loading...</td>
        </tr>
    `;

    try {
        const response = await window.apiRequest(
            `${window.API_BASE_URL}/rewards/admin/redemptions/`,
            {
                method: "GET",
                headers: {
                    "Accept": "application/json"
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Could not load requests.");
        }

        const redemptions = Array.isArray(data)
            ? data
            : (data.results || []);

        if (redemptions.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center">
                        No redemption requests found.
                    </td>
                </tr>
            `;
            return;
        }

        table.innerHTML = redemptions.map(item => {
            let actions = "";

            if (item.status === "PENDING") {
                actions = `
                    <button class="btn btn-success btn-sm mb-1"
                        onclick="updateRedemptionStatus(${item.id}, 'APPROVED')">
                        Approve
                    </button>

                    <button class="btn btn-danger btn-sm mb-1"
                        onclick="updateRedemptionStatus(${item.id}, 'REJECTED')">
                        Reject
                    </button>
                `;
            } else if (item.status === "APPROVED") {
                actions = `
                    <button class="btn btn-primary btn-sm"
                        onclick="updateRedemptionStatus(${item.id}, 'DELIVERED')">
                        Delivered
                    </button>
                `;
            } else {
                actions = "-";
            }

            return `
                <tr>
                    <td>${item.id}</td>
                    <td>${escapeRedemptionHTML(item.user_name)}</td>
                    <td>${escapeRedemptionHTML(item.user_email)}</td>
                    <td>${escapeRedemptionHTML(item.reward_name)}</td>
                    <td>${item.points_spent}</td>
                    <td>${escapeRedemptionHTML(item.delivery_address)}</td>
                    <td>${escapeRedemptionHTML(item.status)}</td>
                    <td>${actions}</td>
                </tr>
            `;
        }).join("");

    } catch (error) {
        table.innerHTML = `
            <tr>
                <td colspan="8" class="text-danger text-center">
                    ${escapeRedemptionHTML(error.message)}
                </td>
            </tr>
        `;

        if (message) message.textContent = error.message;
    }
}


// Update redemption status
async function updateRedemptionStatus(id, newStatus) {
    const message = document.getElementById("redemptionMessage");

    if (!confirm(`Are you sure you want to ${newStatus}?`)) {
        return;
    }

    try {
        const response = await window.apiRequest(
            `${window.API_BASE_URL}/rewards/admin/redemptions/${id}/status/`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify({
                    status: newStatus
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Status update failed.");
        }

        if (message) {
            message.textContent = data.message || "Status updated successfully.";
        }

        await loadAdminRedemptions();

    } catch (error) {
        if (message) {
            message.textContent = error.message;
        }
    }
}


// HTML escaping
function escapeRedemptionHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


// Load requests when page opens
document.addEventListener("DOMContentLoaded", function () {
    loadAdminRedemptions();
});
